import { useState } from 'react';
import { faixas, NIVEIS, ZONAS } from './dados';
import { armasDe, danoDoItem, partesDe, somaDoDano, temHabilidade } from './regras';
import { useRolagem } from './Rolagem';
import type { Ficha, Parte } from './tipos';
import { Cartao, useFicha } from './ui';

export function ZonaDeAcerto() {
  const { s, up } = useFicha();
  const linhas = faixas(s.zona);
  return (
    <Cartao t="Zona de Acerto">
      <div className="z zona" role="group" aria-label="Zona de Acerto">
        {ZONAS.map(([chave, nome]) => (
          <button
            key={chave}
            className={`zb${s.zona === chave ? ' on' : ''}`}
            aria-pressed={s.zona === chave}
            onClick={() => up('zona', (antes) => ({ ...antes, zona: chave }))}
          >
            {nome}
          </button>
        ))}
      </div>
      <table className="ztab z">
        <tbody>
          {NIVEIS.map((nome, i) => (
            <tr key={nome}>
              <td>{nome}</td>
              <td>{linhas[i]}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <TesteDeCombate />
      <div className="hint z">
        Toque num Conhecimento para rolar o 1d20 (+2 se especializado). Combate: 1d20 por região
        arriscada; Sucesso −1 Proteção (Extremo −2), Falha = PE na região.
      </div>
      <div className="hint z fraco">
        Forçar (após falhar, antes da consequência): +1d4 sofrendo 2 PE (Combate ou Conhec.
        especializado) ou 4 PE (não especializado).
      </div>
    </Cartao>
  );
}

const MAXIMO_ARRISCADO = 5;

/** As regiões que a Persona arrisca num Teste de Combate, e o +2. */
export function useArriscar(s: Ficha) {
  const [escolhidas, setEscolhidas] = useState<Parte[]>(['bdir', 'besq']);
  const [esp, setEsp] = useState(false);
  /** Com ela, a mesma região vai mais de uma vez, até 5 no total. */
  const outraVez = temHabilidade(s, 'Outra Vez');
  const partes = partesDe(s);
  const livres = partes.filter(({ c, m }) => !(m > 0 && c >= m)).map(({ k }) => k);
  const validas = escolhidas.filter((k) => livres.includes(k));
  const arriscadas = partes
    .flatMap(({ k }) => validas.filter((cada) => cada === k))
    .filter((k, i, todas) => outraVez || todas.indexOf(k) === i);
  const toca = (k: Parte) => {
    const tem = arriscadas.includes(k);
    const mais = outraVez ? arriscadas.length < MAXIMO_ARRISCADO : !tem;
    setEscolhidas(mais ? [...arriscadas, k] : arriscadas.filter((cada) => cada !== k));
  };
  const botoes = (
    <div className="linha" role="group" aria-label="Regiões a arriscar">
      {partes.map(({ k, nome, curto }) => {
        const vezes = arriscadas.filter((cada) => cada === k).length;
        return (
          <button
            key={k}
            className={`espb largo${vezes ? ' on' : ''}`}
            aria-pressed={vezes > 0}
            aria-label={`Arriscar: ${nome}`}
            disabled={!livres.includes(k)}
            onClick={() => toca(k)}
          >
            {curto}
            {vezes > 1 && ` ×${vezes}`}
          </button>
        );
      })}
      {outraVez && arriscadas.length > 0 && (
        <button className="espb largo" onClick={() => setEscolhidas([])}>
          Limpar
        </button>
      )}
      <button
        className={`espb largo${esp ? ' on' : ''}`}
        aria-pressed={esp}
        title="Soma 2 em cada dado"
        onClick={() => setEsp(!esp)}
      >
        +2
      </button>
    </div>
  );
  return { arriscadas, esp, botoes };
}

/** Escolhe as regiões a arriscar, rola tudo de uma vez e rola o dano. */
function TesteDeCombate() {
  const ficha = useFicha();
  const { s } = ficha;
  const { combate, solta } = useRolagem();
  const { arriscadas, esp, botoes } = useArriscar(s);
  const armas = armasDe(s);
  return (
    <div className="z combate">
      <div className="sub">Teste de Combate</div>
      {botoes}
      <div className="linha">
        <button
          className="tbtn forte"
          disabled={!arriscadas.length}
          onClick={() => combate(arriscadas, esp, ficha)}
        >
          Rolar {arriscadas.length}d20
        </button>
        <button className="tbtn" onClick={() => solta('Dano, sem arma', String(somaDoDano(s)))}>
          Dor {somaDoDano(s)}
        </button>
        {armas.map((item, i) => (
          <button
            key={i}
            className="tbtn"
            onClick={() => solta(`Dano, ${item.n}`, `${danoDoItem(item)}+${somaDoDano(s, item)}`)}
          >
            {item.n} {danoDoItem(item)}+{somaDoDano(s, item)}
          </button>
        ))}
      </div>
      {!armas.length && (
        <div className="fraco miudo">Marque uma arma como Carregada para rolar o dano dela.</div>
      )}
    </div>
  );
}
