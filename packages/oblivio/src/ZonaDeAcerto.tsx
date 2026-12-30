import { useState } from 'react';
import { faixas, NIVEIS, ZONAS } from './dados';
import { contas, danoDoItem, NOME_DA_REGIAO, perdeu, quebrado, REGIOES } from './regras';
import { useRolagem } from './Rolagem';
import type { Regiao } from './tipos';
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

/** Escolhe as regiões a arriscar, rola tudo de uma vez e rola o dano. */
function TesteDeCombate() {
  const ficha = useFicha();
  const { s, c } = ficha;
  const { combate, solta } = useRolagem();
  const [escolhidas, setEscolhidas] = useState<Regiao[]>(['bdir', 'besq']);
  const [esp, setEsp] = useState(false);
  const pode = (k: Regiao) =>
    !perdeu(s, k) && !(s.estresse[k].m > 0 && s.estresse[k].c >= s.estresse[k].m);
  const arriscadas = REGIOES.map(([k]) => k).filter((k) => escolhidas.includes(k) && pode(k));
  const armas = s.inv.filter((item) => item.eq && !quebrado(item) && danoDoItem(item));
  return (
    <div className="z combate">
      <div className="sub">Teste de Combate</div>
      <div className="linha">
        {REGIOES.map(([k, , curto]) => (
          <button
            key={k}
            className={`espb largo${arriscadas.includes(k) ? ' on' : ''}`}
            aria-pressed={arriscadas.includes(k)}
            aria-label={`Arriscar: ${NOME_DA_REGIAO[k]}`}
            disabled={!pode(k)}
            onClick={() =>
              setEscolhidas((antes) =>
                antes.includes(k) ? antes.filter((cada) => cada !== k) : [...antes, k],
              )
            }
          >
            {curto}
          </button>
        ))}
        <button
          className={`espb largo${esp ? ' on' : ''}`}
          aria-pressed={esp}
          title="Soma 2 em cada dado"
          onClick={() => setEsp(!esp)}
        >
          +2
        </button>
      </div>
      <div className="linha">
        <button
          className="tbtn forte"
          disabled={!arriscadas.length}
          onClick={() => combate(arriscadas, esp, ficha)}
        >
          Rolar {arriscadas.length}d20
        </button>
        <button className="tbtn" onClick={() => solta('Dano, sem arma', String(c.dor))}>
          Dor {contas(s).dor}
        </button>
        {armas.map((item, i) => (
          <button
            key={i}
            className="tbtn"
            onClick={() => solta(`Dano, ${item.n}`, `${danoDoItem(item)}+${c.dor}`)}
          >
            {item.n} {danoDoItem(item)}+{c.dor}
          </button>
        ))}
      </div>
      {!armas.length && (
        <div className="fraco miudo">Marque uma arma como Carregada para rolar o dano dela.</div>
      )}
    </div>
  );
}
