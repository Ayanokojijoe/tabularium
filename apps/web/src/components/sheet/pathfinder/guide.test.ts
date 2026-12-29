import type { ListItem, SheetValues } from '@tabula/domain';
import { describe, expect, it } from 'vitest';
import {
  givenSkills,
  guideOf,
  meets,
  pickAncestry,
  pickBackground,
  pickBoosts,
  pickClass,
  poolsAt,
  restartBoosts,
  skillChoices,
  stepsOf,
  withGuide,
} from './guide';
import {
  BACKGROUNDS,
  currentOf,
  findAncestry,
  findClass,
  levelChanges,
  numberOf,
  rankOf,
  textOf,
  type AncestryData,
  type AttributeId,
  type Changes,
  type ClassData,
} from './rules';

const fist = { id: 'punho', values: { nome: 'Punho' } } as ListItem;
const people = (name: string) => findAncestry(name) as AncestryData;
const job = (name: string) => findClass(name) as ClassData;
let ids = 0;
const newId = () => `n${(ids += 1)}`;
const put = (values: SheetValues, changes: Changes) => ({ ...values, ...changes }) as SheetValues;
const boostWith = (values: SheetValues, key: string, picks: AttributeId[], level = 1) => {
  const pool = poolsAt(values, guideOf(values), level).find((one) => one.key === key);
  if (!pool) throw new Error(`sem o grupo ${key}`);
  return put(values, pickBoosts(values, pool, picks));
};
const attributes = (values: SheetValues) =>
  ['for', 'des', 'con', 'int', 'sab', 'car'].map((id) => numberOf(values, id));

describe('progressão guiada', () => {
  it('trocar a ancestralidade tira o que a anterior deu', () => {
    let sheet = put({}, pickAncestry({}, people('Elfo')));
    expect(attributes(sheet)).toEqual([0, 1, -1, 1, 0, 0]);
    sheet = boostWith(sheet, '1a', ['for']);
    expect(numberOf(sheet, 'for')).toBe(1);
    sheet = put(sheet, pickAncestry(sheet, people('Humano')));
    expect(attributes(sheet)).toEqual([0, 0, 0, 0, 0, 0]);
  });
  it('monta um mago inteiro, com a vida cheia', () => {
    const blank: SheetValues = { pv: { current: 10 } };
    let sheet = put(blank, pickAncestry(blank, people('Elfo')));
    sheet = put(sheet, pickClass(sheet, job('Mago'), fist));
    sheet = boostWith(sheet, '1f', ['des', 'con', 'int', 'sab']);
    expect(attributes(sheet)).toEqual([0, 2, 0, 3, 1, 0]);
    // 6 do elfo e 6 do mago, sem Constituição.
    expect(currentOf(sheet, 'pv')).toBe(12);
    expect(sheet.ataques).toEqual([fist]);
    expect(rankOf(sheet, 'arcanismo')).toBe(1);
  });
  it('trocar a classe troca também as perícias que ela treina', () => {
    let sheet = put({}, pickClass({}, job('Mago'), fist));
    sheet = put(sheet, pickClass(sheet, job('Alquimista'), fist));
    expect(rankOf(sheet, 'arcanismo')).toBe(0);
    expect(rankOf(sheet, 'manufatura')).toBe(1);
  });
  it('trocar o antecedente troca perícia, saber e talento, e deixa os escritos à mão', () => {
    const [first, second] = BACKGROUNDS.filter(
      (one, index, all) => index === 0 || one.pericia !== all[0]?.pericia,
    );
    if (!first || !second) throw new Error('faltam antecedentes');
    const own = { id: 'meu', values: { nome: 'Queijos', grau: 'treinado', bonus: 9 } } as ListItem;
    let sheet = put({ saberes: [own] }, pickBackground({ saberes: [own] }, first.nome, newId));
    expect(rankOf(sheet, first.pericia)).toBe(1);
    sheet = put(sheet, pickBackground(sheet, second.nome, newId));
    expect(rankOf(sheet, first.pericia)).toBe(0);
    expect(rankOf(sheet, second.pericia)).toBe(1);
    const names = (id: string) =>
      (sheet[id] as ListItem[]).map(({ values }) => String(values.nome));
    expect(names('saberes')).toEqual(['Queijos', second.saber]);
    expect(names('talentos')).toEqual([second.talento]);
  });
  it('perícias do 1º nível: as da classe já vêm, e as escolhidas entram e saem', () => {
    let sheet = put({}, pickClass({}, job('Guerreiro'), fist));
    const guide = guideOf(sheet);
    const free = ['medicina', 'natureza', 'religiao', 'sociedade'].filter(
      (id) => !givenSkills(sheet).includes(id),
    );
    expect(skillChoices(sheet, guide)).toBeGreaterThan(0);
    sheet = put(sheet, withGuide(sheet, {}, { ...guide, trained: free.slice(0, 1) }));
    expect(rankOf(sheet, free[0] ?? '')).toBe(1);
    sheet = put(sheet, withGuide(sheet, {}, { ...guideOf(sheet), trained: [] }));
    expect(rankOf(sheet, free[0] ?? '')).toBe(0);
  });
  it('subir dá os aumentos do nível, e voltar os desfaz', () => {
    let sheet = put({ nivel: 4 }, pickClass({ nivel: 4 }, job('Guerreiro'), fist));
    const up = () => {
      const level = numberOf(sheet, 'nivel') + 1;
      sheet = put(sheet, withGuide(sheet, levelChanges(sheet, level), guideOf(sheet)));
    };
    up();
    sheet = boostWith(sheet, '5', ['for', 'des', 'con', 'sab'], 5);
    sheet = put(sheet, withGuide(sheet, {}, { ...guideOf(sheet), raises: { 5: 'intimidacao' } }));
    const before = numberOf(sheet, 'con');
    expect(rankOf(sheet, 'intimidacao')).toBe(1);
    sheet = put(sheet, withGuide(sheet, levelChanges(sheet, 4), guideOf(sheet)));
    expect(numberOf(sheet, 'con')).toBe(before - 1);
    expect(rankOf(sheet, 'intimidacao')).toBe(0);
    up();
    expect(numberOf(sheet, 'con')).toBe(before);
  });
  it('a ficha preenchida à mão fica como está até a pessoa pedir', () => {
    const byHand: SheetValues = {
      classe: 'Guerreiro',
      nivel: 3,
      for: 4,
      con: 2,
      prof_atletismo: 'especialista',
      pv_classe: 10,
      pv: { current: 20 },
    };
    const guide = guideOf(byHand);
    expect(guide.from).toBe(3);
    expect(stepsOf(byHand).some(({ id }) => id === 'atributos')).toBe(false);
    const same = put(byHand, withGuide(byHand, {}, guide));
    expect(attributes(same)).toEqual(attributes(byHand));
    expect(same.pv).toEqual({ current: 20 });
    const again = put(byHand, restartBoosts(byHand));
    expect(numberOf(again, 'con')).toBe(0);
    expect(poolsAt(again, guideOf(again), 1).map(({ key }) => key)).toContain('1f');
  });
  it('um texto estranho no campo não quebra a ficha', () => {
    for (const progressao of ['{', 'null', '[]', '{"base":3,"boosts":{"1f":"for"}}']) {
      expect(guideOf({ progressao }).trained).toEqual([]);
    }
  });
  it('os passos começam pela ancestralidade e somem quando feitos', () => {
    const open = (values: SheetValues) =>
      stepsOf(values)
        .filter(({ done }) => !done)
        .map(({ id }) => id);
    expect(open({})[0]).toBe('ancestralidade');
    const sheet = put({}, pickAncestry({}, people('Elfo')));
    expect(open(sheet)[0]).toBe('heranca');
    expect(textOf(sheet, 'ancestralidade')).toBe('Elfo');
  });
  it('confere o pré-requisito que dá para conferir', () => {
    const sheet: SheetValues = { for: 2, prof_medicina: 'treinado' };
    expect(meets(sheet, '')).toBe(true);
    expect(meets(sheet, 'Força +2')).toBe(true);
    expect(meets(sheet, 'Força +3')).toBe(false);
    expect(meets(sheet, 'treinado em Medicina')).toBe(true);
    expect(meets(sheet, 'especialista em Medicina')).toBe(false);
    expect(meets(sheet, 'treinado em Religião ou Medicina')).toBe(true);
    expect(meets(sheet, 'santo ou profano')).toBeNull();
    expect(meets(sheet, 'Dedicação: Marechal')).toBe(false);
  });
});
