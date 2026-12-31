import {
  compileTemplate,
  computeDerived,
  SystemTemplateSchema,
  valueProblem,
  type FieldValue,
  type SheetValues,
} from '@tabula/domain';
import { describe, expect, it } from 'vitest';
import template from './sistema.fixture.json';
import { crT, inic, md, peM, puM, pvM, sorteado, vazia, type S } from './calc';
import { exporta, FOLHA, importa, lerBx, muda, type Item, type Vals } from './troca';

const compiled = (() => {
  const result = compileTemplate(SystemTemplateSchema.parse(template));
  if (!result.ok) throw new Error('sistema inválido');
  return result.value;
})();
const like = (s: S) => ({ ...s, nome: '', img: '', reg: [] });
const heroes = (n: number) =>
  Array.from({ length: n }, (_, i) => sorteado(i % 2 ? 'm' : 'p', 1 + ((i * 7) % 20)));

describe('troca com o Tabularium', () => {
  it('só escreve campos do sistema, com valores que ele aceita', () => {
    for (const s of heroes(60)) {
      for (const [id, value] of Object.entries(exporta(s))) {
        const field = compiled.fieldsById.get(id);
        expect(field, id).toBeDefined();
        if (field) expect(valueProblem(field, value as FieldValue), `${id}`).toBeUndefined();
      }
    }
  });

  it('vai e volta sem perder nada', () => {
    for (const s of heroes(60)) {
      const back = importa(exporta(s) as Vals, s.nome, s.img);
      expect(like(back)).toEqual(like(s));
      expect(muda(back, exporta(s) as Vals, null)).toEqual({});
    }
  });

  it('as contas do sistema batem com as da ficha', () => {
    for (const s of heroes(60)) {
      const d = computeDerived(compiled, exporta(s) as SheetValues);
      const calc = (id: string) => {
        const r = d.computed[id];
        return r?.ok ? r.value : NaN;
      };
      const max = (id: string) => {
        const r = d.resourceMax[id];
        return r?.ok ? r.value : NaN;
      };
      expect([calc('cr'), calc('iniciativa'), calc('for_mod')]).toEqual([
        crT(s),
        inic(s),
        md(s, 'for'),
      ]);
      expect([max('pe'), max('pu')]).toEqual([peM(s), puM(s)]);
    }
  });

  it('o dano que veio do combate vale mais que o guardado na folha', () => {
    const s = sorteado('p', 5);
    const values = { ...exporta(s), pv: { current: 3, max: pvM(s), temp: 2 }, exaustao: 1 };
    const back = importa(values as Vals, s.nome, '');
    expect([back.pv, back.pvt, back.ex]).toEqual([3, 2, 1]);
  });

  it('manda só o que mudou, e não desfaz a parte que outra pessoa mexeu', () => {
    const s = sorteado('p', 5);
    const base = exporta(s) as Vals;
    const other = (exporta({ ...s, nota: 'do Mestre' }) as Vals)[FOLHA];
    const change = muda({ ...s, son: 'Ver o fim do mar' }, { ...base, [FOLHA]: other }, s);
    expect(Object.keys(change).sort()).toEqual([FOLHA, 'sonho']);
    const back = importa({ ...base, ...change } as Vals, s.nome, '');
    expect([back.son, back.nota]).toEqual(['Ver o fim do mar', 'do Mestre']);
  });

  it('lê a ficha antiga, sem a folha', () => {
    const old: Vals = {
      nivel: 6,
      for: 16,
      des: 14,
      con: 14,
      sab: 10,
      esp: 12,
      raca: 'homem_peixe',
      estilo: 'guerreiro_oni',
      profissao: 'cozinheiro',
      pv: { current: 30, max: 71 },
      pe: { current: 5 },
      pu: { current: 0 },
      dados_vida: { current: 4 },
      cr_bonus: 2,
      deslocamento: 12,
      prof_atletismo: true,
      condicoes: ['caido', 'doente'],
      ataques: [
        { id: 'a', values: { nome: 'Kanabo', detalhe: 'Concussão', bonus: 6, dano: '1d10+3' } },
      ],
      individualidades: [{ id: 'i', values: { nome: 'Invenção minha', descricao: 'Texto' } }],
      equipamentos: [{ id: 'e', values: { nome: 'Corda', qtd: 2, peso: 3 } }],
      dinheiro: 5000,
    };
    const s = importa(old, 'Antigo', '');
    expect(s).toMatchObject({ nv: 6, rc: 'hpeixe', est: 'oni', pf: 'cozinheiro', pv: 30, pe: 5 });
    expect([pvM(s), crT(s), s.ps, s.ber, s.dv]).toEqual([71, 14, ['atl'], 5000, 4]);
    expect(s.cond).toEqual(['Caído', 'Doente']);
    expect(s.ws[0]).toMatchObject({ n: 'Kanabo', d: '1d10' });
    expect((exporta(s).ataques as Item[])[0]?.values).toMatchObject({ bonus: 6, dano: '1d10+3' });
    expect(s.cri.ind[0]?.[0]).toBe('Invenção minha');
    expect(s.eq[0]).toMatchObject({ n: 'Corda', q: 2 });
  });

  it('os bônus do app entram na conta e nunca são guardados', () => {
    const s = { ...sorteado('p', 3) };
    const bx = lerBx({ cr: 2, pe: 3 });
    const with2 = { ...s, ...(bx && { bx }) };
    expect([crT(with2) - crT(s), peM(with2) - peM(s)]).toEqual([2, 3]);
    expect(muda(with2, exporta(s) as Vals, s)).toEqual({});
  });

  it('a ficha vazia cabe folgada na sessão', () => {
    expect(JSON.stringify(exporta(vazia())).length).toBeLessThan(6000);
  });
});
