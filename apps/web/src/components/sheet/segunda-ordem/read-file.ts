import type { DeviceRepository, SheetValues } from '@tabula/domain';
import { splitSheet, SHEET_MAX } from './character';
import { convertCharacter, readSegundaOrdem } from './convert';
import { flushKit, openKit } from './kit';
import { pictureOf } from './picture';

export interface ReadCharacter {
  name: string;
  values: SheetValues;
  /** O retrato do arquivo, ainda no tamanho original. */
  image: Blob | null;
}

/** Os personagens do arquivo da ficha avulsa, com a folha inteira. `null` se for outra coisa. */
export async function readCharacters(
  device: DeviceRepository,
  text: string,
): Promise<{ characters: ReadCharacter[]; creatures: number } | null> {
  const file = readSegundaOrdem(text);
  if (!file) return null;
  const kit = await openKit(device, 'arquivo');
  const characters: ReadCharacter[] = [];
  for (const raw of file.characters) {
    const { name, values } = convertCharacter(raw);
    const sheet = kit.leFicha(kit.cheio(raw));
    const saved = sheet ? kit.emTexto(sheet, JSON.stringify(raw)) : '';
    characters.push({
      name,
      values: saved.length <= SHEET_MAX ? { ...values, ...splitSheet(saved) } : values,
      image: sheet && pictureOf(sheet.img.u),
    });
  }
  await flushKit(device);
  return { characters, creatures: file.creatures.length };
}
