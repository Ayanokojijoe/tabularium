/* A mesa de Quem Narra: as Ameaças, as Personas guardadas e a cena. */
import { useState, type ReactNode } from 'react';
import { escolheArquivo, nomeDeArquivo, salvaArquivo } from './arquivos';
import { Bestiario, FichaDaAmeaca } from './Bestiario';
import { daAmeaca, daFicha, dePe, moveNaFila, mudaCena, ordemDaMesa, passaVez } from './cena';
import { confirma } from './Confirmacao';
import { emTexto, leArquivo } from './guarda';
import { comPe, contas, novoId, papelDe, perdeu, REGIOES } from './regras';
import { MAZELAS } from './textos';
import type { Ameaca, DaMesa, Ficha, Mesa, NaCena, Regiao } from './tipos';
import { Desenho, Figura, Numero, Texto, usePalco } from './ui';
import ICONES from './icones';

type MudaMesa = (muda: (antes: Mesa) => Mesa) => void;
type MudaFicha = (id: string, ficha: Ficha) => void;

export function MesaDeQuemNarra({
  m,
  set,
  fichas,
  aoMudarFicha,
  abre,
  mostravel,
  acoes,
  ini = 'am',
}: {
  m: Mesa;
  set: MudaMesa;
  /** Quem joga agora. */
  fichas: DaMesa[];
  aoMudarFicha: MudaFicha;
  /** Abre a folha de uma Persona guardada. */
  abre: (id: string) => void;
  mostravel?: boolean | undefined;
  acoes?: ReactNode;
  ini?: string | undefined;
}) {
  const { hb } = usePalco();
  const [aba, setAba] = useState(ini);
  const poe = (b: Ameaca) =>
    set((antes) => {
      const iguais = antes.ps.filter((um) => um.b?.n === b.n).length;
      return mudaCena(antes, (ps) => [
        ...ps,
        daAmeaca(b, novoId(), iguais ? `${b.n} ${iguais + 1}` : b.n),
      ]);
    });
  const poeFicha = (id: string, f: Ficha) =>
    set((antes) => mudaCena(antes, (ps) => [...ps, daFicha(id, f, novoId())]));
  return (
    <>
      <div className="mesatopo">
        <div className="gtitle">Quem Narra</div>
        <div className="linha">{acoes}</div>
      </div>
      <nav className="tabs" aria-label="Partes">
        {[
          ['am', 'Ameaças'],
          ['fi', `Personas${hb.fi.length ? ` (${hb.fi.length})` : ''}`],
          ['ce', `Cena${m.ps.length ? ` (${m.ps.length})` : ''}`],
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
      {aba === 'am' ? (
        <Bestiario cena={poe} />
      ) : aba === 'fi' ? (
        <Personas m={m} abre={abre} poe={poeFicha} />
      ) : (
        <Cena
          m={m}
          set={set}
          fichas={fichas}
          aoMudarFicha={aoMudarFicha}
          mostravel={mostravel}
          ir={setAba}
          poe={poeFicha}
        />
      )}
    </>
  );
}

/** NPCs e fichas prontas, guardados neste aparelho. */
function Personas({
  m,
  abre,
  poe,
}: {
  m: Mesa;
  abre: (id: string) => void;
  poe: (id: string, f: Ficha) => void;
}) {
  const { hb, setHb, toast } = usePalco();
  const carrega = async () => {
    const arquivo = await escolheArquivo('.json,application/json');
    if (!arquivo) return;
    const lidas = leArquivo(await arquivo.text())?.fichas ?? [];
    if (!lidas.length) {
      toast('Esse arquivo não tem ficha de Oblívio.');
      return;
    }
    setHb((antes) => ({ ...antes, fi: [...antes.fi, ...lidas.map((f) => ({ id: novoId(), f }))] }));
    toast(lidas.length > 1 ? `${lidas.length} Personas guardadas` : 'Persona guardada');
  };
  return (
    <>
      <div className="linha barra">
        <span className="texto cresce">
          NPCs e fichas de playtest ficam aqui, só no seu aparelho.
        </span>
        <button className="tbtn" onClick={() => void carrega()}>
          Carregar JSON
        </button>
        <button className="tbtn forte" onClick={() => abre('')}>
          Criar Persona
        </button>
      </div>
      <div className="ameacas largas">
        {hb.fi.map(({ id, f }) => {
          const c = contas(f);
          const nome = f.nome || 'Sem nome';
          const presente = m.ps.some(({ ficha }) => ficha === id);
          return (
            <div
              key={id}
              className="ameaca persona"
              style={{ '--gc': c.papel.cor } as React.CSSProperties}
            >
              <span
                className="foto"
                style={f.portrait ? { backgroundImage: `url("${f.portrait}")` } : undefined}
              >
                {!f.portrait && <Desenho n={c.papel.img} />}
              </span>
              <span className="diz">
                <b>{nome}</b>
                <small className="grau">{c.papel.n}</small>
                <small>
                  Estresse {c.pe}/{c.limite} · Proteção {c.protecao}
                </small>
                <span className="linha">
                  <button className="espb largo forte" onClick={() => abre(id)}>
                    Abrir
                  </button>
                  <button className="espb largo" disabled={presente} onClick={() => poe(id, f)}>
                    {presente ? 'Na cena' : 'Pôr na cena'}
                  </button>
                  <button
                    className="espb largo"
                    onClick={() => salvaArquivo(`${nomeDeArquivo(nome)}.oblivio.json`, emTexto(f))}
                  >
                    Salvar
                  </button>
                  <button
                    className="espb largo"
                    aria-label={`Apagar ${nome}`}
                    onClick={async () => {
                      if (
                        await confirma({
                          title: `Apagar ${nome}?`,
                          message: 'Não dá para desfazer.',
                          confirmLabel: 'Apagar',
                          danger: true,
                        })
                      ) {
                        setHb((antes) => ({
                          ...antes,
                          fi: antes.fi.filter((cada) => cada.id !== id),
                        }));
                      }
                    }}
                  >
                    ✕
                  </button>
                </span>
              </span>
            </div>
          );
        })}
      </div>
      {!hb.fi.length && (
        <p className="texto fraco">
          Nenhuma ainda. Carregue o JSON de uma ficha ou crie uma do zero.
        </p>
      )}
    </>
  );
}

function Cena({
  m,
  set,
  fichas,
  aoMudarFicha,
  mostravel,
  ir,
  poe,
}: {
  m: Mesa;
  set: MudaMesa;
  fichas: DaMesa[];
  aoMudarFicha: MudaFicha;
  mostravel?: boolean | undefined;
  ir: (aba: string) => void;
  poe: (id: string, f: Ficha) => void;
}) {
  const { open, hb, setHb } = usePalco();
  const [nome, setNome] = useState('');
  const todas = [...fichas, ...hb.fi];
  const donaDe = ({ ficha }: NaCena) => todas.find(({ id }) => id === ficha)?.f;
  const mudaDona = (id: string, f: Ficha) =>
    hb.fi.some((cada) => cada.id === id)
      ? setHb((antes) => ({
          ...antes,
          fi: antes.fi.map((cada) => (cada.id === id ? { id, f } : cada)),
        }))
      : aoMudarFicha(id, f);
  /** Quem tem ficha aparece com os números que estão nela agora. */
  const agora = (um: NaCena): NaCena => {
    const f = donaDe(um);
    if (!f) return um;
    const c = contas(f);
    return {
      ...um,
      n: f.nome || um.n,
      pe: c.pe,
      lim: Math.max(1, c.distribuido || c.limite),
      protM: c.protecao,
      maz: MAZELAS.filter(({ k }) => f.maz[k]).map(({ n }) => n),
    };
  };
  const muda = (id: string, parte: Partial<NaCena>) =>
    set((antes) =>
      mudaCena(antes, (ps) => ps.map((um) => (um.id === id ? { ...um, ...parte } : um))),
    );
  const ordem = ordemDaMesa(m).map(agora);
  const modo = m.ini ?? 'fila';
  return (
    <div className="cenagrade">
      <div>
        <div className="linha barra">
          <h2 className="cresce">{m.rod ? `Rodada ${m.rod}` : 'Cena'}</h2>
          {m.rod > 0 && (
            <button className="tbtn" onClick={() => set((antes) => ({ ...antes, rod: 0, vez: 0 }))}>
              Zerar
            </button>
          )}
          <button
            className="tbtn forte"
            disabled={!m.ps.length}
            onClick={() => set((antes) => passaVez(antes, (um) => dePe(agora(um))))}
          >
            {m.rod ? 'Próximo' : 'Começar'}
          </button>
          {mostravel && (
            <button
              className={`tbtn${m.vis ? ' on' : ''}`}
              aria-pressed={!!m.vis}
              disabled={!m.ps.length}
              onClick={() => set((antes) => ({ ...antes, vis: !antes.vis }))}
            >
              {m.vis ? 'Jogadores veem a ordem' : 'Mostrar a ordem'}
            </button>
          )}
        </div>
        {m.ps.length > 0 && (
          <div className="linha" role="group" aria-label="Ordem dos turnos">
            <span className="fraco">Ordem:</span>
            {(
              [
                ['fila', 'Fila (você arruma)'],
                ['pront', 'Maior Prontidão'],
              ] as const
            ).map(([chave, rotulo]) => (
              <button
                key={chave}
                className={`espb largo${modo === chave ? ' on' : ''}`}
                aria-pressed={modo === chave}
                onClick={() => set((antes) => mudaCena(antes, (ps) => ps, chave))}
              >
                {rotulo}
              </button>
            ))}
          </div>
        )}
        {!m.ps.length && (
          <div className="opt">
            <p className="texto">Ninguém na cena.</p>
            <button className="tbtn" onClick={() => ir('am')}>
              Escolher Ameaças
            </button>
          </div>
        )}
        {ordem.map((um, i) => {
          const f = donaDe(um);
          return (
            <div
              key={um.id}
              className={`nacena${m.rod && i === m.vez ? ' vez' : ''}${dePe(um) ? '' : ' fora'}`}
              role="group"
              aria-label={um.n}
            >
              <div className="linha">
                {modo === 'fila' ? (
                  <span className="setas">
                    <button
                      aria-label={`Subir ${um.n} na fila`}
                      disabled={!i}
                      onClick={() => set((antes) => moveNaFila(antes, um.id, -1))}
                    >
                      ▲
                    </button>
                    <button
                      aria-label={`Descer ${um.n} na fila`}
                      disabled={i === ordem.length - 1}
                      onClick={() => set((antes) => moveNaFila(antes, um.id, 1))}
                    >
                      ▼
                    </button>
                  </span>
                ) : (
                  <Numero
                    className="curtinho"
                    title="Prontidão"
                    aria-label={`Prontidão de ${um.n}`}
                    v={um.pront}
                    on={(pront) => muda(um.id, { pront })}
                  />
                )}
                {um.b ? (
                  <Figura n={ICONES[um.b.ic] ? um.b.ic : 'bicho'} s={30} />
                ) : f ? (
                  <Desenho n={papelDe(f.papel).img} className="aicon" />
                ) : (
                  <Figura n="perfil" s={30} />
                )}
                <b className="cresce nomeNaCena">{um.n}</b>
                {um.b && (
                  <button
                    className="espb largo"
                    onClick={() => um.b && open(<FichaDaAmeaca b={um.b} p={um} />)}
                  >
                    Ficha
                  </button>
                )}
                <button
                  className="x"
                  aria-label={`Tirar ${um.n} da cena`}
                  onClick={() =>
                    set((antes) => mudaCena(antes, (ps) => ps.filter(({ id }) => id !== um.id)))
                  }
                >
                  ✕
                </button>
              </div>
              <Medidor
                p={um}
                f={f}
                muda={(parte) => muda(um.id, parte)}
                mudaFicha={(ficha) => um.ficha && mudaDona(um.ficha, ficha)}
              />
              <Texto
                aria-label={`Anotação de ${um.n}`}
                placeholder="anotação"
                v={um.ob}
                on={(ob) => muda(um.id, { ob })}
              />
            </div>
          );
        })}
      </div>
      <div>
        <div className="sub">Quem joga</div>
        {fichas.length ? (
          <div className="linha">
            {fichas.map(({ id, f }) => {
              const presente = m.ps.some(({ ficha }) => ficha === id);
              return (
                <button
                  key={id}
                  className={`espb largo${presente ? ' on' : ''}`}
                  disabled={presente}
                  onClick={() => poe(id, f)}
                >
                  {presente ? '' : '+ '}
                  {f.nome || 'Sem nome'}
                </button>
              );
            })}
          </div>
        ) : (
          <p className="texto fraco">
            Ninguém na mesa. Inicie a sessão: as Personas aparecem aqui quando eles entrarem.
          </p>
        )}
        <div className="linha" style={{ marginTop: 10 }}>
          <Texto
            className="cresce"
            aria-label="Outro nome"
            placeholder="outro nome"
            v={nome}
            on={setNome}
          />
          <button
            className="espb largo"
            disabled={!nome.trim()}
            onClick={() => {
              set((antes) =>
                mudaCena(antes, (ps) => [
                  ...ps,
                  {
                    id: novoId(),
                    n: nome.trim(),
                    pe: 0,
                    lim: 10,
                    prot: 0,
                    protM: 0,
                    pa: 5,
                    paM: 5,
                    pront: 0,
                    maz: [],
                    ob: '',
                  },
                ]),
              );
              setNome('');
            }}
          >
            Pôr
          </button>
        </div>
        {m.ps.length > 0 && (
          <button
            className="tbtn perigo"
            style={{ marginTop: 14 }}
            onClick={async () => {
              if (
                await confirma({
                  title: 'Limpar a cena?',
                  message: 'Tira todo mundo e zera as rodadas.',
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

/** Estresse, Proteção, PA e mazelas de quem está na cena. */
function Medidor({
  p,
  f,
  muda,
  mudaFicha,
}: {
  p: NaCena;
  f: Ficha | undefined;
  muda: (parte: Partial<NaCena>) => void;
  mudaFicha: (ficha: Ficha) => void;
}) {
  const [quanto, setQuanto] = useState(0);
  const [regiao, setRegiao] = useState<Regiao>('torso');
  const aplica = (pe: number) => {
    if (f) mudaFicha(comPe(f, regiao, pe));
    else muda({ pe: Math.max(0, Math.min(p.lim, p.pe + pe)) });
    setQuanto(0);
  };
  const conta = (nome: string, valor: number, maximo: number, chave: 'prot' | 'pa') => (
    <span className="mini" role="group" aria-label={`${nome} de ${p.n}`}>
      {nome}
      <button
        aria-label={`${nome} de ${p.n}: menos 1`}
        disabled={!valor}
        onClick={() => muda({ [chave]: valor - 1 })}
      >
        −
      </button>
      <b>
        {valor}/{maximo}
      </b>
      <button
        aria-label={`${nome} de ${p.n}: mais 1`}
        disabled={valor >= maximo}
        onClick={() => muda({ [chave]: valor + 1 })}
      >
        +
      </button>
    </span>
  );
  return (
    <>
      <div className="linha">
        <div
          className="barraPe"
          role="meter"
          aria-label={`Estresse de ${p.n}`}
          aria-valuenow={p.pe}
          aria-valuemin={0}
          aria-valuemax={p.lim}
        >
          <i style={{ width: `${Math.min(100, (p.pe / p.lim) * 100)}%` }} />
          <span>
            Estresse {p.pe}/{p.lim}
          </span>
        </div>
        <Numero
          className="curtinho"
          aria-label={`Quanto PE, ${p.n}`}
          v={quanto}
          max={999}
          on={setQuanto}
        />
        {f && (
          <select
            className="curto"
            aria-label={`Região de ${p.n}`}
            value={regiao}
            onChange={(evento) => setRegiao(evento.target.value as Regiao)}
          >
            {REGIOES.filter(([k]) => !perdeu(f, k)).map(([k, , curto]) => (
              <option key={k} value={k}>
                {curto} {f.estresse[k].c}/{f.estresse[k].m}
              </option>
            ))}
          </select>
        )}
        <button className="espb largo forte" disabled={!quanto} onClick={() => aplica(quanto)}>
          Causar
        </button>
        <button className="espb largo" disabled={!quanto} onClick={() => aplica(-quanto)}>
          Aliviar
        </button>
      </div>
      <div className="linha">
        {conta(
          'Proteção',
          Math.min(p.prot, Math.max(p.prot, p.protM)),
          Math.max(p.prot, p.protM),
          'prot',
        )}
        {conta('PA', p.pa, p.paM, 'pa')}
        <select
          className="curto"
          aria-label={`Pôr mazela em ${p.n}`}
          value=""
          onChange={(evento) => {
            const { value } = evento.target;
            if (f) mudaFicha({ ...f, maz: { ...f.maz, [value]: true } });
            else {
              const nome = MAZELAS.find(({ k }) => k === value)?.n ?? value;
              if (!p.maz.includes(nome)) muda({ maz: [...p.maz, nome] });
            }
          }}
        >
          <option value="">+ mazela</option>
          {MAZELAS.map(({ k, n }) => (
            <option key={k} value={k}>
              {n}
            </option>
          ))}
        </select>
        {p.maz.map((nome) => (
          <button
            key={nome}
            className="espb largo on"
            title={MAZELAS.find(({ n }) => n === nome)?.x}
            aria-label={`Tirar ${nome} de ${p.n}`}
            onClick={() => {
              const chave = MAZELAS.find(({ n }) => n === nome)?.k ?? '';
              if (f) mudaFicha({ ...f, maz: { ...f.maz, [chave]: false } });
              else muda({ maz: p.maz.filter((cada) => cada !== nome) });
            }}
          >
            {nome} ✕
          </button>
        ))}
      </div>
    </>
  );
}
