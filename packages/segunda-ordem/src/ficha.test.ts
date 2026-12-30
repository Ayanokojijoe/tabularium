import { afterEach, describe, expect, it } from 'vitest';
import { arte, lePacote, nomeDaArte, poePacote } from './arte';
import { sorteia } from './dados-mesa';
import { cheio, doTexto, emTexto, leveza } from './guarda';
import { abreLoja, loja } from './loja';
import { OFI } from './oficiais';
import { duas } from './teste';
import { vultoDe } from './vulto';

const FOTO = 'data:image/webp;base64,AAAA';
const MENOR = 'data:image/webp;base64,CCCC';
const RETRATO = 'data:image/webp;base64,BBBB';
/** Uma imagem que falta é o mesmo que nenhuma. */
const semAlt = (v: unknown): unknown =>
  JSON.parse(
    JSON.stringify(v, (k, q: unknown) => ((k === 'u' && q === '') || k === 'alt' ? undefined : q)),
  );
const PRONTAS = OFI.flatMap((g) => g.l);

afterEach(() => poePacote({}));

describe('guardar a ficha em texto', () => {
  it('as 18 prontas voltam iguais', () => {
    expect(PRONTAS).toHaveLength(18);
    for (const f of PRONTAS) {
      const { pv, pvM, pd, pdM, imp, impM } = f;
      const volta = doTexto(emTexto(f), '', { pv, pvM, pd, pdM, imp, impM });
      // O que é nome de grupo da lista não faz parte da ficha.
      expect(semAlt({ ...volta, ori: '' }), f.nome).toEqual(semAlt({ ...f, ori: '' }));
    }
  });

  it('a imagem da pessoa vai no retrato, e a do pacote só pelo nome', () => {
    poePacote({ alan: FOTO });
    const f = PRONTAS[0];
    const propria = emTexto({ ...f, img: { ...f.img, u: RETRATO } });
    expect(propria).not.toContain(RETRATO);
    expect(doTexto(propria, MENOR, {})?.img.u).toBe(MENOR);
    const doPacote = emTexto({ ...f, img: { ...f.img, u: FOTO } });
    expect(doPacote).toContain('arte:alan');
    expect(doTexto(doPacote, '', {})?.img.u).toBe(FOTO);
    poePacote({});
    expect(doTexto(doPacote, MENOR, {})?.img.u).toBe(MENOR);
  });

  it('quem não tem as imagens guarda a ficha sem apagar as artes', () => {
    const imagens = { alan: FOTO, item: MENOR };
    poePacote(imagens);
    const f = PRONTAS[0];
    const it0 = { id: 'x', n: 'Faca', e: 1, x: '', u: MENOR } as (typeof f)['it'][number];
    const comArte = emTexto({
      ...f,
      it: [it0],
      img: { ...f.img, u: FOTO, alt: { u: MENOR, w: 1, h: 1 } },
    });
    poePacote({});
    for (const retrato of ['', RETRATO]) {
      const lida = doTexto(comArte, retrato, {});
      if (!lida || lida.t !== 'a') throw new Error('não leu');
      const salva = emTexto({ ...lida, nome: 'Outro' }, comArte);
      expect(JSON.parse(salva)).toMatchObject({
        nome: 'Outro',
        it: [{ u: 'arte:item' }],
        img: { u: 'arte:alan', alt: { u: 'arte:item' } },
      });
    }
  });

  it('texto vazio ou pela metade não vira ficha', () => {
    expect(doTexto('', '', {})).toBeNull();
    expect(doTexto('{"t":"a","no', '', {})).toBeNull();
    expect(doTexto('3', '', {})).toBeNull();
  });
});

describe('arquivo de imagens', () => {
  it('aceita só imagens, e só deste arquivo', () => {
    const texto = JSON.stringify({
      app: 'segunda-ordem',
      arte: { alan: FOTO, ruim: 'https://exemplo.com/a.png', 'NOME!': FOTO },
    });
    expect(lePacote(texto)).toEqual({ alan: FOTO });
    expect(lePacote('{"app":"outra","arte":{"alan":"x"}}')).toBeNull();
    expect(lePacote('oi')).toBeNull();
  });

  it('troca a imagem pelo nome e o nome pela imagem', () => {
    poePacote({ alan: FOTO });
    expect(arte('alan')).toBe(FOTO);
    expect(nomeDaArte(FOTO)).toBe('alan');
    const guardado = leveza([{ u: FOTO, v: RETRATO }]);
    expect(guardado).toEqual([{ u: 'arte:alan', v: RETRATO }]);
    expect(cheio(guardado)).toEqual([{ u: FOTO, v: RETRATO }]);
  });

  it('sem ele, há uma silhueta para pessoa e outra para criatura', () => {
    expect(vultoDe('heitor')[0]).toBeTruthy();
    expect(vultoDe('monstro')[0]).toBeTruthy();
    expect(vultoDe('monstro')[0]).not.toBe(vultoDe('heitor')[0]);
  });
});

it('o dano do crítico soma os dois maiores dados', () => {
  expect(duas({ v: [6, 6, 2] } as Parameters<typeof duas>[0])).toBe(12);
  expect(duas({ v: [2, 8, 8] } as Parameters<typeof duas>[0])).toBe(16);
});

it('o dado cai em todas as faces, e em nenhuma outra', () => {
  const faces = new Set(Array.from({ length: 400 }, () => sorteia(6)));
  expect([...faces].sort()).toEqual([1, 2, 3, 4, 5, 6]);
});

it('a loja avisa cada mudança a quem guarda', () => {
  const avisos: [string, string | null][] = [];
  abreLoja([['a', '1']], (chave, valor) => avisos.push([chave, valor]));
  expect(loja.getItem('a')).toBe('1');
  loja.setItem('b', '2');
  loja.removeItem('a');
  expect(loja.length).toBe(1);
  expect(avisos).toEqual([
    ['b', '2'],
    ['a', null],
  ]);
});
