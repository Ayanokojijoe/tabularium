/* O escudo de Quem Narra: as regras à mão, rolagens e tabelas. */
import { useState, type ReactNode } from 'react';
import { BASE_DO_GRAU, COR_DO_GRAU } from './ameacas';
import { dado, faixas, NIVEIS, ZONAS } from './dados';
import { DIFICULDADES } from './evolucao';
import { nomeDeGente, TABELAS } from './gerador';
import { figura } from './imagens';
import { REGIOES } from './regras';
import { useRolagem } from './Rolagem';
import { ACOES, FARDOS, MAZELAS } from './textos';
import { acha } from './ui';

const NOME_DA_ZONA = Object.fromEntries(ZONAS);
const FORCAR = [
  ['Combate, ou Conhecimento especializado', '2 PE'],
  ['Conhecimento sem especialização', '4 PE'],
  ['Comprar o sucesso de uma Falha Regular', '1 Coragem'],
  ['Comprar o sucesso de uma Falha Extrema', '2 Coragem'],
];
const GOLPE = [
  'Escolha a arma e quem está no alcance. Gasta 2 PA.',
  'Arrisque regiões do corpo: 1d20 para cada uma.',
  'Sucesso Regular tira 1 de Proteção do alvo. Sucesso Extremo tira 2.',
  'Falha Regular dá 1 PE na região arriscada. Falha Extrema dá 2.',
  'Proteção em 0: role o dano da arma mais a Dor. É o PE que o alvo sofre.',
];
const FORA_DE_ACAO = [
  ['1ª vez', 'No Chão e Sem Reação. Volta com metade do limite. Role um Fardo.'],
  ['2ª vez', 'No Chão e Sem Reação. Recupera Fôlego +1. Role um Fardo.'],
  ['3ª vez', 'Morte.'],
];

const Bloco = ({ t, children, largo }: { t: string; children: ReactNode; largo?: boolean }) => (
  <section className={`bloco escBloco${largo ? ' largo' : ''}`} aria-label={t}>
    <h3>{t}</h3>
    {children}
  </section>
);

export function Escudo({ gera }: { gera: ReactNode }) {
  const { solta } = useRolagem();
  const [busca, setBusca] = useState('');
  const [sorteado, setSorteado] = useState<readonly [string, string] | null>(null);
  const [formula, setFormula] = useState('');
  const acoes = ACOES.filter(([nome, x]) => acha(busca, nome, x));
  const mazelas = MAZELAS.filter(({ n, x }) => acha(busca, n, x));
  const fardos = FARDOS.filter(({ n, x }) => acha(busca, n, x));
  const tudo = !busca.trim();
  const fardo = () => {
    const i = solta('Fardo', '1d6') - 1;
    const { n, x } = FARDOS[i] ?? FARDOS[0];
    setSorteado([`Fardo: ${n}`, x]);
  };
  return (
    <div className="escudo">
      <div className="escTopo">
        <div className="linha">
          {gera}
          <input
            type="search"
            placeholder="Buscar ação, mazela ou fardo"
            aria-label="Buscar no escudo"
            value={busca}
            onChange={(evento) => setBusca(evento.target.value)}
          />
        </div>
        <div className="linha" role="group" aria-label="Rolagens rápidas">
          {[4, 6, 8, 10, 12, 20, 100].map((lados) => (
            <button key={lados} className="tbtn" onClick={() => solta(`d${lados}`, `1d${lados}`)}>
              d{lados}
            </button>
          ))}
          <form
            className="linha"
            onSubmit={(evento) => {
              evento.preventDefault();
              if (/\d/.test(formula)) solta(formula, formula);
            }}
          >
            <input
              className="curtinho formula"
              placeholder="2d6+3"
              aria-label="Outra rolagem"
              value={formula}
              onChange={(evento) => setFormula(evento.target.value)}
            />
            <button className="tbtn">Rolar</button>
          </form>
          <button
            className="tbtn"
            onClick={() => setSorteado(['Região', REGIOES[dado(REGIOES.length) - 1][1]])}
          >
            Região
          </button>
          <button className="tbtn" onClick={fardo}>
            Fardo
          </button>
          <button className="tbtn" onClick={() => setSorteado(['Nome', nomeDeGente()])}>
            Nome
          </button>
          {TABELAS.map(([nome, linhas]) => (
            <button
              key={nome}
              className="tbtn"
              onClick={() => setSorteado([nome, linhas[dado(linhas.length) - 1]])}
            >
              {nome}
            </button>
          ))}
        </div>
        {sorteado && (
          <p className="sorteado" role="status">
            <b>{sorteado[0]}</b> {sorteado[1]}
          </p>
        )}
      </div>
      <div className="escGrade">
        {tudo && (
          <>
            <Bloco t="Zona de Acerto">
              <table className="ztab">
                <thead>
                  <tr>
                    <td />
                    {ZONAS.map(([chave, nome]) => (
                      <th key={chave}>{nome}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {NIVEIS.map((nivel, i) => (
                    <tr key={nivel}>
                      <td>{nivel}</td>
                      {ZONAS.map(([chave]) => (
                        <td key={chave}>{faixas(chave)[i]}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
              <p>Especialização soma 2. O 1 no dado é sempre Falha Extrema.</p>
            </Bloco>
            <Bloco t="Um ataque">
              <ol>
                {GOLPE.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ol>
            </Bloco>
            <Bloco t="Forçar e Coragem">
              <p>Depois de falhar e antes da consequência: +1d4 no dado, e paga.</p>
              <table className="ztab">
                <tbody>
                  {FORCAR.map(([x, custa]) => (
                    <tr key={x}>
                      <td>{x}</td>
                      <td>{custa}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Bloco>
            <Bloco t="Lugares e alcance">
              <p>
                São 4 lugares de cada lado, e o 1 é a frente. Da frente à frente é 1 Casa; cada
                lugar para trás soma 1.
              </p>
              <table className="ztab">
                <thead>
                  <tr>
                    <td>Você no lugar</td>
                    {[1, 2, 3, 4].map((alvo) => (
                      <th key={alvo}>Alvo {alvo}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {[1, 2, 3, 4].map((meu) => (
                    <tr key={meu}>
                      <td>{meu}</td>
                      {[1, 2, 3, 4].map((alvo) => (
                        <td key={alvo}>{meu + alvo - 1}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
              <p>Mover custa 2 PA e anda até a Velocidade.</p>
            </Bloco>
            <Bloco t="Fora de Ação">
              <table className="ztab">
                <tbody>
                  {FORA_DE_ACAO.map(([vez, x]) => (
                    <tr key={vez}>
                      <td>{vez}</td>
                      <td>{x}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Bloco>
            <Bloco t="Evoluções da Missão">
              <p>Ao concluir a Missão, cada um recebe 1, mais a dificuldade dela:</p>
              <table className="ztab">
                <tbody>
                  {DIFICULDADES.map(([nome, quantas]) => (
                    <tr key={nome}>
                      <td>{nome}</td>
                      <td>{quantas}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p>Cada uma vira uma Habilidade, Geral ou Única do Papel.</p>
            </Bloco>
            <Bloco t="Membro perdido e prótese">
              <p>
                A Guilhotina tira um braço ou uma perna, no 1d4: braço esquerdo, braço direito,
                perna esquerda, perna direita.
              </p>
              <p>O limite do membro perdido, e o PE que estava nele, vão para o resto do corpo.</p>
              <p>
                A prótese, um membro novo ou uma arma, aguenta 5 PE além do limite. Só Kit de
                Ferramentas ou uma habilidade a conserta. Falha Extrema num ataque que passe da
                metade da Carne a destrói.
              </p>
            </Bloco>
            <Bloco t="Números por Grau" largo>
              <table className="ztab">
                <thead>
                  <tr>
                    {['Grau', 'Estresse', 'Prot.', 'Veloc.', 'Atributos', 'PE', 'Dificuldade'].map(
                      (nome) => (
                        <th key={nome}>{nome}</th>
                      ),
                    )}
                  </tr>
                </thead>
                <tbody>
                  {BASE_DO_GRAU.map(({ lim, prot, vel, atributo, d, dif }, i) => (
                    <tr key={i}>
                      <td style={{ color: COR_DO_GRAU[i] }}>{i + 1}</td>
                      <td>{lim}</td>
                      <td>{prot}</td>
                      <td>{vel}</td>
                      <td>{atributo}</td>
                      <td>{d}</td>
                      <td>{NOME_DA_ZONA[dif]}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p>São números da ficha, para começar. Não são os do livro.</p>
            </Bloco>
          </>
        )}
        {mazelas.length > 0 && (
          <Bloco t="Mazelas" largo>
            <div className="escItens">
              {mazelas.map(({ k, n, x }) => (
                <div key={k} className="escItem">
                  <img src={figura(`maz_${k}`)} alt="" />
                  <p>
                    <b>{n}</b> {x}
                  </p>
                </div>
              ))}
            </div>
          </Bloco>
        )}
        {fardos.length > 0 && (
          <Bloco t="Fardos: 1d6, para sempre" largo>
            <div className="escItens">
              {fardos.map(({ k, n, x }) => (
                <div key={k} className="escItem">
                  <img src={figura(`far_${k}`)} alt="" />
                  <p>
                    <b>
                      {FARDOS.findIndex((cada) => cada.k === k) + 1}. {n}
                    </b>{' '}
                    {x}
                  </p>
                </div>
              ))}
            </div>
          </Bloco>
        )}
        {acoes.length > 0 && (
          <Bloco t="Ações: 5 PA por turno, nada duas vezes" largo>
            <div className="escItens">
              {acoes.map(([nome, x]) => (
                <p key={nome}>
                  <b>{nome}</b> {x}
                </p>
              ))}
            </div>
          </Bloco>
        )}
        {!tudo && !acoes.length && !mazelas.length && !fardos.length && (
          <p className="texto fraco">Nada com esse nome.</p>
        )}
      </div>
    </div>
  );
}
