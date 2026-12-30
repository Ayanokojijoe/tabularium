import {
  defaultValue,
  type CompiledTemplate,
  type FieldValue,
  type SheetValues,
} from '@tabula/domain';
import type { Ficha, Vida } from '@tabula/segunda-ordem';
import { SKILLS } from './skills';

/*
 * A ficha inteira mora em campos de texto ("folha", "folha_2"…). Os números que a mesa usa também
 * ficam nos campos comuns; em PV, PD, Ímpeto, armadura e pavor, são eles que valem.
 */
export type Changes = Record<string, FieldValue>;
const TEXT_MAX = 10_000;
export const PARTS = 30;
export const SHEET_FIELDS = Array.from({ length: PARTS }, (_, index) =>
  index ? `folha_${index + 1}` : 'folha',
);
export const SHEET_MAX = TEXT_MAX * PARTS;

export function splitSheet(saved: string): Changes {
  let rest = saved;
  return Object.fromEntries(
    SHEET_FIELDS.map((id) => {
      // Sem cortar um emoji ao meio.
      const cut = /[\ud800-\udbff]/.test(rest.charAt(TEXT_MAX - 1)) ? TEXT_MAX - 1 : TEXT_MAX;
      const part = rest.slice(0, cut);
      rest = rest.slice(cut);
      return [id, part];
    }),
  );
}

const textOf = (values: SheetValues, id: string): string => {
  const value = values[id];
  return typeof value === 'string' ? value : '';
};
export const savedSheet = (values: SheetValues): string =>
  SHEET_FIELDS.map((id) => textOf(values, id)).join('');

const resource = (values: SheetValues, id: string): { current: number; max: number } | null => {
  const value = values[id];
  return value && typeof value === 'object' && 'current' in value && 'max' in value
    ? { current: Number(value.current) || 0, max: Number(value.max) || 0 }
    : null;
};
/** O que o Mestre também muda pelos campos comuns. */
export function vitalsOf(values: SheetValues): Partial<Vida> {
  const pv = resource(values, 'pv');
  const pd = resource(values, 'pd');
  const impetus = resource(values, 'impeto');
  return {
    ...(pv && { pv: pv.current, pvM: pv.max }),
    ...(pd && { pd: pd.current, pdM: pd.max }),
    ...(impetus && { imp: impetus.current, impM: impetus.max }),
    ...(typeof values.armadura === 'number' && { pa: values.armadura }),
    ...(typeof values.pavor === 'boolean' && { pav: values.pavor }),
  };
}

const dieOf = (values: SheetValues, id: string) => Number(textOf(values, id).slice(1)) || undefined;
const rows = (values: SheetValues, id: string) => {
  const value = values[id];
  return Array.isArray(value)
    ? value.flatMap((item) => (typeof item === 'object' && 'values' in item ? [item.values] : []))
    : [];
};

/** A ficha feita só pelos campos comuns, antes de ter a folha própria. `null` se está em branco. */
export function fromFields(
  compiled: CompiledTemplate,
  values: SheetValues,
  name: string,
): object | null {
  const touched = compiled.template.fields.some((field) => {
    if (field.type === 'computed' || values[field.id] === undefined) return false;
    const first = defaultValue(field);
    const value = values[field.id];
    if (first === undefined) return value !== '' && !(Array.isArray(value) && value.length === 0);
    return JSON.stringify(value) !== JSON.stringify(first);
  });
  if (!touched) return null;
  return {
    t: 'a',
    nome: name,
    jog: textOf(values, 'jogador'),
    perf: textOf(values, 'perfil') || 'Executor',
    ocup: textOf(values, 'ocupacao'),
    voc: textOf(values, 'vocacao'),
    idade: textOf(values, 'idade'),
    nv: values.nivel,
    nat: textOf(values, 'natureza'),
    riq: Number(textOf(values, 'riqueza').slice(1)) || 0,
    apt: textOf(values, 'area_aptidao'),
    resumo: textOf(values, 'resumo'),
    cap: values.capacidade,
    at: { f: dieOf(values, 'fisico'), m: dieOf(values, 'mente'), e: dieOf(values, 'emocao') },
    per: Object.fromEntries(SKILLS.map(({ key, id }) => [key, dieOf(values, `${id}_dado`)])),
    hab: rows(values, 'habilidades').map((row) => ({ n: row.nome, t: row.tipo, x: row.texto })),
    it: rows(values, 'itens').map((row) => ({ n: row.nome, e: row.espacos, x: row.texto })),
    rel: rows(values, 'relacoes').map((row) => ({
      n: row.nome,
      g: row.pontos,
      us: row.usada,
      x: row.texto,
    })),
    hist: textOf(values, 'historia'),
    nota: textOf(values, 'notas'),
    ...vitalsOf(values),
  };
}

export const changesFrom = (values: SheetValues, next: Changes): [string, FieldValue][] =>
  Object.entries(next).filter(
    ([id, value]) => JSON.stringify(values[id] ?? '') !== JSON.stringify(value),
  );

export type { Ficha };
