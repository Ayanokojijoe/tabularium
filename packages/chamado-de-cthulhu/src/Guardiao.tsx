import type { ReactNode } from 'react';
import type { Criatura, DaMesa, Ficha, Mesa, MudaMesa, NaCena } from './tipos';
import { useState } from 'react';
import { Bestiario, FichaDaCriatura } from './Bestiario';
import { Codice } from './Codice';
import { confirma } from './Confirmacao';
import { Quadro } from './Quadro';
import { vidaDaCriatura } from './criaturas';
import { rolaD100 } from './dados';
import ICONES from './icones';
import { deriva, novoId } from './regras';
import { estilo, BotaoIcone, Campo, Figura, Numero, Texto, useFicha } from './ui';

export const MESA_VAZIA: Mesa = { ps: [], vez: 0, rod: 0, qd: [] };

export type MudaFicha = (id: string, ficha: Ficha) => void;

export function MesaDoGuardiao({
  m,
  set,
  fichas,
  aoMudarFicha,
  mostravel,
  acoes,
  ini = 'bi',
}: {
  m: Mesa;
  set: MudaMesa;
  fichas: DaMesa[];
  aoMudarFicha: MudaFicha;
  /** A mesa está em sessão: dá para mostrar a ordem a quem joga. */
  mostravel?: boolean | undefined;
  acoes?: ReactNode;
  ini?: string;
}) {
  const [aba, setAba] = useState(ini);
  const poeNaCena = (nova: Criatura) =>
    set((antes) => {
      const iguais = antes.ps.filter((pessoa) => pessoa.b?.n === nova.n).length;
      return {
        ...antes,
        ps: [
          ...antes.ps,
          {
            id: novoId(),
            n: iguais ? `${nova.n} ${iguais + 1}` : nova.n,
            b: { ...nova, img: undefined },
            pv: vidaDaCriatura(nova),
            pm: Math.floor(nova.a.pod / 5),
            des: nova.a.des,
            ob: '',
          },
        ],
      };
    });
  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-center gap-2">
        <h1 className="fd text-[1.9rem] flex-1 min-w-[200px]">Mesa do Guardião</h1>
        {acoes}
      </div>
      <nav className="tabs2" aria-label="Partes">
        {[
          ['bi', 'Bestiário'],
          ['ce', `Cena${m.ps.length ? ` (${m.ps.length})` : ''}`],
          ['qd', 'Quadro'],
          ['co', 'Códice'],
        ].map(([chave, nome]) => (
          <button
            key={chave}
            className={aba === chave ? 'on' : ''}
            aria-current={aba === chave}
            onClick={() => setAba(chave)}
          >
            {nome}
          </button>
        ))}
      </nav>
      {aba === 'bi' ? (
        <Bestiario cena={poeNaCena} />
      ) : aba === 'ce' ? (
        <Cena
          m={m}
          set={set}
          fichas={fichas}
          aoMudarFicha={aoMudarFicha}
          mostravel={mostravel}
          ir={() => setAba('bi')}
        />
      ) : aba === 'co' ? (
        <Codice />
      ) : (
        <Quadro v={m.qd} on={(valor) => set((antes) => ({ ...antes, qd: valor(antes.qd) }))} />
      )}
    </div>
  );
}

function Cena({
  m,
  set,
  fichas,
  aoMudarFicha,
  mostravel,
  ir,
}: {
  m: Mesa;
  set: MudaMesa;
  fichas: DaMesa[];
  aoMudarFicha: MudaFicha;
  /** A mesa está em sessão: dá para mostrar a ordem a quem joga. */
  mostravel?: boolean | undefined;
  ir: () => void;
}) {
  const { open, hb } = useFicha();
  const [nome, setNome] = useState('');
  const [des, setDes] = useState(50);
  /** Quem joga aparece com a Vida e a Sanidade que estão na ficha agora. */
  const agora = (pessoa: NaCena): NaCena => {
    const dona = fichas.find(({ id }) => id === pessoa.ficha)?.f;
    return dona
      ? { ...pessoa, n: dona.nome || pessoa.n, pv: dona.pv, pm: dona.pm, san: dona.san }
      : pessoa;
  };
  const emOrdem = (lista: NaCena[]) => lista.map(agora).sort((a, b) => b.des - a.des);
  const ordem = emOrdem(m.ps);
  const muda = (id: string, parte: Partial<NaCena>) =>
    set((antes) => ({
      ...antes,
      ps: antes.ps.map((pessoa) => (pessoa.id === id ? { ...pessoa, ...parte } : pessoa)),
    }));
  const dePe = (alguem: NaCena) => alguem.pv > 0;
  const proximo = () =>
    set((antes) => {
      const ordem = emOrdem(antes.ps);
      if (!ordem.some(dePe)) {
        return antes;
      }
      if (!antes.rod) {
        return { ...antes, rod: 1, vez: ordem.findIndex(dePe) };
      }
      let vez = antes.vez;
      let rodada = antes.rod;
      do {
        vez++;
        if (vez >= ordem.length) {
          vez = 0;
          rodada++;
        }
      } while (!dePe(ordem[vez]));
      return { ...antes, vez: vez, rod: rodada };
    });
  const [secretos, setSecretos] = useState<string[]>([]);
  const testaTodos = (nome: string) =>
    setSecretos(
      m.ps.flatMap((pessoa) => {
        const dona = fichas.find(({ id }) => id === pessoa.ficha)?.f;
        if (!dona) {
          return [];
        }
        const contas = deriva(dona, hb);
        const valor =
          nome === 'Sorte'
            ? dona.sorte
            : nome === 'Sanidade'
              ? (pessoa.san ?? dona.san)
              : (contas.P[nome]?.t ?? 0);
        const teste = rolaD100(valor);
        return [
          `${pessoa.n}: ${nome} ${valor}, tirou ${teste.r}, ${['falha crítica', 'falha', 'sucesso', 'sucesso bom', 'extremo', 'extremo, crítico'][teste.n]}`,
        ];
      }),
    );
  const temInvestigador = m.ps.some(({ ficha }) => fichas.some(({ id }) => id === ficha));
  return (
    <div className="g2">
      <div>
        <div className="flex flex-wrap items-center gap-2 mb-3">
          <h2 className="fd text-[1.4rem] flex-1">{m.rod ? `Rodada ${m.rod}` : 'Cena'}</h2>
          {m.rod > 0 && (
            <button className="b" onClick={() => set((antes) => ({ ...antes, rod: 0, vez: 0 }))}>
              Zerar rodadas
            </button>
          )}
          <button className="b p" disabled={!m.ps.length} onClick={proximo}>
            {m.rod ? 'Próximo' : 'Começar'}
          </button>
          {mostravel && (
            <button
              className={`b${m.vis ? ' sel' : ''}`}
              aria-pressed={!!m.vis}
              disabled={!m.ps.length}
              onClick={() => set((antes) => ({ ...antes, vis: !antes.vis }))}
            >
              {m.vis ? 'Jogadores veem a ordem' : 'Mostrar a ordem aos jogadores'}
            </button>
          )}
        </div>
        {!m.ps.length && (
          <div className="pan">
            <p className="mb-3">
              Ninguém na cena. Traga os investigadores da mesa ou uma criatura.
            </p>
            <button className="b" onClick={ir}>
              Abrir o bestiário
            </button>
          </div>
        )}
        {ordem.map((pessoa, i) => {
          const dona = fichas.find(({ id }) => id === pessoa.ficha)?.f;
          const { b } = pessoa;
          const maximo = pessoa.b
            ? vidaDaCriatura(pessoa.b)
            : Math.max(pessoa.pv, dona ? deriva(dona, hb).pvM : 1);
          return (
            <div
              key={pessoa.id}
              className={`cen${m.rod && i === m.vez ? ' vez' : ''}${dePe(pessoa) ? '' : ' fora'}`}
            >
              <Campo l="DES">
                <Numero
                  className="!px-1 text-center"
                  aria-label={`DES de ${pessoa.n}`}
                  v={pessoa.des}
                  on={(valor) => muda(pessoa.id, { des: valor })}
                />
              </Campo>
              <div className="min-w-0 grid gap-1.5">
                <div className="flex items-center gap-2">
                  <Figura
                    n={pessoa.b ? (ICONES[pessoa.b.ic] ? pessoa.b.ic : 'bicho') : 'perfil'}
                    s={26}
                  />
                  <b className="flex-1 min-w-0 leading-tight">{pessoa.n}</b>
                  {pessoa.san !== undefined && (
                    <span className="tg">
                      {'San '}
                      {pessoa.san}
                    </span>
                  )}
                  {b && (
                    <button
                      className="b s"
                      onClick={() =>
                        open(
                          <FichaDaCriatura
                            b={b}
                            p={pessoa}
                            md={(valor) => muda(pessoa.id, valor)}
                          />,
                        )
                      }
                    >
                      Ficha
                    </button>
                  )}
                  <BotaoIcone
                    n="x"
                    t={`Tirar ${pessoa.n}`}
                    on={() =>
                      set((antes) => {
                        const ordem = emOrdem(antes.ps);
                        const onde = ordem.findIndex((item) => item.id === pessoa.id);
                        return {
                          ...antes,
                          ps: antes.ps.filter((pessoa2) => pessoa2.id !== pessoa.id),
                          vez: Math.max(
                            0,
                            Math.min(
                              onde < antes.vez ? antes.vez - 1 : antes.vez,
                              ordem.length - 2,
                            ),
                          ),
                        };
                      })
                    }
                  />
                </div>
                <VidaNaCena
                  p={pessoa}
                  mx={maximo}
                  on={(pv) =>
                    pessoa.ficha && dona
                      ? aoMudarFicha(pessoa.ficha, { ...dona, pv })
                      : muda(pessoa.id, { pv })
                  }
                />
                <Texto
                  className="!py-1 text-[.9rem]"
                  aria-label={`Anotação de ${pessoa.n}`}
                  placeholder="Condições e anotações"
                  v={pessoa.ob}
                  on={(valor) => muda(pessoa.id, { ob: valor })}
                />
              </div>
            </div>
          );
        })}
      </div>
      <div className="grid gap-4 content-start">
        <section className="pan">
          <div className="pt">
            <h2>Investigadores</h2>
          </div>
          {fichas.length ? (
            <div className="flex flex-wrap gap-1.5">
              {fichas.map(({ id, f: dona }) => {
                const presente = m.ps.some(({ ficha }) => ficha === id);
                return (
                  <button
                    key={id}
                    className={`b s${presente ? ' sel' : ''}`}
                    disabled={presente}
                    onClick={() =>
                      set((antes) => ({
                        ...antes,
                        ps: [
                          ...antes.ps,
                          {
                            id: novoId(),
                            ficha: id,
                            n: dona.nome || 'Sem nome',
                            pv: dona.pv,
                            pm: dona.pm,
                            des: dona.a.des,
                            san: dona.san,
                            ob: '',
                          },
                        ],
                      }))
                    }
                  >
                    {presente ? '' : '+ '}
                    {dona.nome || 'Sem nome'}
                  </button>
                );
              })}
            </div>
          ) : (
            <p className="dim">
              Nenhum jogador na mesa. Inicie a sessão: as fichas aparecem aqui quando eles entrarem.
            </p>
          )}
          <div className="grid grid-cols-[minmax(0,1fr)_70px_auto] gap-1.5 items-end mt-3">
            <Campo l="Outro nome">
              <Texto v={nome} on={setNome} />
            </Campo>
            <Campo l="DES">
              <Numero v={des} on={setDes} />
            </Campo>
            <button
              className="b"
              disabled={!nome.trim()}
              onClick={() => {
                set((antes) => ({
                  ...antes,
                  ps: [
                    ...antes.ps,
                    { id: novoId(), n: nome.trim(), pv: 10, pm: 0, des: des, ob: '' },
                  ],
                }));
                setNome('');
              }}
            >
              Pôr
            </button>
          </div>
        </section>
        {temInvestigador && (
          <section className="pan">
            <div className="pt">
              <h2>Teste secreto</h2>
            </div>
            <p className="dim2 mb-2">Rola para todos os investigadores da cena, só aqui.</p>
            <div className="flex flex-wrap gap-1.5">
              {['Encontrar', 'Escutar', 'Psicologia', 'Furtividade', 'Sorte', 'Sanidade'].map(
                (item) => (
                  <button key={item} className="b s" onClick={() => testaTodos(item)}>
                    {item}
                  </button>
                ),
              )}
            </div>
            {secretos.length > 0 && (
              <div className="grid gap-1 mt-3" role="status">
                {secretos.map((linha) => (
                  <p key={linha} className="cd">
                    {linha}.
                  </p>
                ))}
              </div>
            )}
          </section>
        )}
        {m.ps.length > 0 && (
          <button
            className="b g"
            onClick={async () => {
              if (
                await confirma({
                  title: 'Limpar a cena?',
                  message: 'Tira todo mundo e zera as rodadas. O quadro fica.',
                  confirmLabel: 'Limpar',
                  danger: true,
                })
              ) {
                set((antes) => ({ ...antes, ps: [], vez: 0, rod: 0 }));
              }
            }}
          >
            Limpar a cena
          </button>
        )}
      </div>
    </div>
  );
}

function VidaNaCena({ p, mx, on }: { p: NaCena; mx: number; on: (pv: number) => void }) {
  const [quanto, setQuanto] = useState(0);
  const aplica = (pv: number) => {
    on(Math.max(0, Math.min(mx, pv)));
    setQuanto(0);
  };
  return (
    <div className="flex items-center gap-1.5">
      <div className="bar2 flex-1" style={estilo({ '--c': '#c9453d', '--c2': '#7d1f1f' })}>
        <i style={{ width: `${Math.min(100, (p.pv / mx) * 100)}%` }} />
        <span>
          <b>
            {p.pv}/{mx}
          </b>
        </span>
      </div>
      <Numero className="!w-14" aria-label={`Quanto, ${p.n}`} v={quanto} on={setQuanto} />
      <button
        className="b s"
        disabled={!quanto}
        onClick={() => aplica(p.pv - Math.max(0, quanto - (p.b?.arm ?? 0)))}
      >
        Dano
      </button>
      <button className="b s" disabled={!quanto} onClick={() => aplica(p.pv + quanto)}>
        Cura
      </button>
    </div>
  );
}
