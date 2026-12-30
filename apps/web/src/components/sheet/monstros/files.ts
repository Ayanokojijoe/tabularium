import { CreatureSchema, type Creature } from '@tabula/domain';
import { toast } from 'sonner';

const fileName = (name: string, extension: string) =>
  `${
    name
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'monstro'
  }.${extension}`;
function download(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

const FORMAT = 'tabularium-monstros';
/** A foto fica na campanha, por isso não vai no arquivo. */
export function saveCreatures(system: string, creatures: readonly Creature[]) {
  const text = JSON.stringify(
    {
      formato: FORMAT,
      versao: 1,
      sistema: system,
      monstros: creatures.map(({ portrait: _photo, ...creature }) => creature),
    },
    null,
    2,
  );
  const [first] = creatures;
  const name = creatures.length === 1 && first ? first.name : 'monstros';
  download(new Blob([text], { type: 'application/json' }), fileName(name, 'json'));
  if (creatures.some(({ portrait }) => portrait)) {
    toast('As fotos não vão no arquivo', { description: 'Elas ficam na campanha.' });
  }
}

/** Lê um arquivo salvo aqui ou na Eclipse. O que não serve fica de fora da lista. */
export function readCreatures(
  text: string,
  system: string,
  fromEclipse: ((raw: unknown) => Creature | null) | undefined,
): Creature[] {
  let data: { formato?: unknown; sistema?: unknown; app?: unknown; monstros?: unknown };
  try {
    data = JSON.parse(text) as typeof data;
  } catch {
    return [];
  }
  if (!Array.isArray(data?.monstros)) return [];
  const read =
    data.formato === FORMAT && data.sistema === system
      ? (raw: unknown) => raw
      : data.app === 'bestiario' && fromEclipse
        ? fromEclipse
        : () => null;
  return data.monstros.flatMap((raw: unknown) => {
    let creature: unknown;
    try {
      creature = read(raw);
    } catch {
      return [];
    }
    const parsed = CreatureSchema.safeParse(creature);
    if (!parsed.success) return [];
    // A foto é da campanha de onde o arquivo saiu, e o id pode já existir nesta.
    const { portrait: _photo, ...rest } = parsed.data;
    return [{ ...rest, id: crypto.randomUUID() }];
  });
}

const toDataUrl = (blob: Blob) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('leitura'));
    reader.readAsDataURL(blob);
  });
/** Dentro de uma imagem nada se carrega de fora: as letras e a foto vão embutidas. */
async function styleText(): Promise<string> {
  const faces: Promise<string>[] = [];
  const rules: string[] = [];
  for (const sheet of document.styleSheets) {
    let list: CSSRuleList;
    try {
      list = sheet.cssRules;
    } catch {
      continue;
    }
    for (const rule of list) {
      if (!(rule instanceof CSSFontFaceRule)) {
        rules.push(rule.cssText);
        continue;
      }
      const family = rule.style.getPropertyValue('font-family');
      const url = /url\("?([^")]+\.woff2)"?\)/.exec(rule.style.getPropertyValue('src'))?.[1];
      if (!url || !/Cabin|Cinzel|Chakra/.test(family)) continue;
      faces.push(
        fetch(new URL(url, sheet.href ?? document.baseURI))
          .then((response) => response.blob())
          .then(toDataUrl)
          .then(
            (data) =>
              `@font-face{font-family:${family};font-weight:${rule.style.getPropertyValue('font-weight')};font-style:${rule.style.getPropertyValue('font-style')};src:url(${data})}`,
            () => '',
          ),
      );
    }
  }
  return [...(await Promise.all(faces)), ...rules].join('\n');
}

/** A ficha desenhada numa imagem PNG. */
export async function sheetImage(sheet: HTMLElement): Promise<Blob> {
  const frame = sheet.closest<HTMLElement>('.mst');
  if (!frame) throw new Error('fora da área de monstros');
  const margin = 12;
  const scale = 2;
  const width = sheet.offsetWidth + margin * 2;
  const height = sheet.offsetHeight + margin * 2;
  const copy = sheet.cloneNode(true) as HTMLElement;
  for (const element of copy.querySelectorAll('[data-fora], input')) element.remove();
  for (const element of copy.querySelectorAll<HTMLElement>('button.em')) {
    element.style.cssText = 'border:0;background:none';
  }
  await Promise.all(
    [...copy.querySelectorAll('img')].map(async (image) => {
      image.src = await toDataUrl(await (await fetch(image.src)).blob());
    }),
  );
  const box = document.createElement('div');
  box.className = 'mst';
  box.dataset.letra = frame.dataset.letra ?? '';
  box.style.cssText = `${frame.style.cssText};width:${width}px;height:${height}px;min-height:0;padding:${margin}px;box-sizing:border-box;border:0;border-radius:0`;
  const style = document.createElement('style');
  style.textContent = await styleText();
  box.append(style, copy);
  const markup = new XMLSerializer().serializeToString(box);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><foreignObject width="100%" height="100%">${markup}</foreignObject></svg>`;
  const image = new Image();
  image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  await image.decode();
  const canvas = document.createElement('canvas');
  canvas.width = width * scale;
  canvas.height = height * scale;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('sem canvas');
  context.scale(scale, scale);
  context.drawImage(image, 0, 0);
  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('imagem vazia')))),
  );
}
export const saveImage = async (sheet: HTMLElement, name: string) =>
  download(await sheetImage(sheet), fileName(name, 'png'));
export const copyImage = (sheet: HTMLElement) =>
  navigator.clipboard.write([new ClipboardItem({ 'image/png': sheetImage(sheet) })]);
/** O texto da ficha, com uma linha por parágrafo. */
export const copyText = (sheet: HTMLElement) =>
  navigator.clipboard.writeText(
    [...sheet.querySelectorAll<HTMLElement>('h2, p, hr')]
      .map((one) =>
        one.tagName === 'HR'
          ? ''
          : one.querySelector('.tq')
            ? [...one.querySelectorAll('.tq')].map(({ textContent }) => textContent).join(', ')
            : (one.textContent ?? '').trim(),
      )
      .join('\n')
      .trim(),
  );
