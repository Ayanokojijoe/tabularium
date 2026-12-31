/* Arquivos: baixar, escolher e foto. */
type Salvador = (nome: string, arquivo: Blob) => Promise<boolean>;
let salvador: Salvador | undefined;
/** Dentro do Tabularium, quem salva é o app: no Android, a página não baixa sozinha. */
export const usaSalvador = (s: Salvador) => {
  salvador = s;
};
/** Baixa o arquivo. Dentro do claude.ai o download passa pelo app. Devolve false se não foi salvo. */
export const download = (name: string, text: string) =>
  salvaImg(name, new Blob([text], { type: 'application/json' }));
export async function salvaImg(name: string, blob: Blob): Promise<boolean> {
  if (salvador) return salvador(name, blob);
  const c = (
    window as unknown as {
      claude?: {
        use?: (
          n: string,
        ) => Promise<{ save?: (o: { filename: string; data: Blob }) => Promise<unknown> } | null>;
      };
    }
  ).claude;
  if (c?.use) {
    let d: Awaited<ReturnType<typeof c.use>> = null;
    try {
      d = await c.use('downloads');
    } catch {
      /* segue para o jeito normal */
    }
    if (d?.save) {
      try {
        await d.save({ filename: name, data: blob });
        return true;
      } catch {
        return false;
      }
    }
  }
  const u = URL.createObjectURL(blob),
    a = document.createElement('a');
  a.href = u;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(u), 2000);
  return true;
}
export const pick = (accept: string): Promise<File | null> =>
  new Promise((ok) => {
    const i = document.createElement('input');
    i.type = 'file';
    /* alguns celulares escondem os .json quando o tipo é pedido */ i.accept =
      /json/.test(accept) && matchMedia('(pointer:coarse)').matches ? '' : accept;
    i.onchange = () => ok(i.files?.[0] ?? null);
    i.oncancel = () => ok(null);
    i.click();
  });
export async function photo(f: File): Promise<string> {
  const u = URL.createObjectURL(f);
  try {
    const im = await new Promise<HTMLImageElement>((ok, no) => {
      const i = new Image();
      i.onload = () => ok(i);
      i.onerror = () => no(new Error('Não consegui abrir essa imagem.'));
      i.src = u;
    });
    const N = 440,
      q = Math.min(im.width, im.height),
      c = document.createElement('canvas');
    c.width = c.height = N;
    c.getContext('2d')!.drawImage(
      im,
      (im.width - q) / 2,
      Math.max(0, (im.height - q) * 0.2),
      q,
      q,
      0,
      0,
      N,
      N,
    );
    return c.toDataURL('image/jpeg', 0.82);
  } finally {
    URL.revokeObjectURL(u);
  }
}
export const slug = (n: string) =>
  n
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .toLowerCase() || 'personagem';
/** Imagem inteira, reduzida para caber na memória. */
export async function larga(f: File, lado = 1280): Promise<string> {
  const u = URL.createObjectURL(f);
  try {
    const im = await new Promise<HTMLImageElement>((ok, no) => {
        const i = new Image();
        i.onload = () => ok(i);
        i.onerror = () => no(new Error('Não consegui abrir essa imagem.'));
        i.src = u;
      }),
      q = Math.min(1, lado / Math.max(im.width, im.height)),
      c = document.createElement('canvas');
    c.width = Math.round(im.width * q);
    c.height = Math.round(im.height * q);
    c.getContext('2d')!.drawImage(im, 0, 0, c.width, c.height);
    return c.toDataURL('image/jpeg', 0.72);
  } finally {
    URL.revokeObjectURL(u);
  }
}
