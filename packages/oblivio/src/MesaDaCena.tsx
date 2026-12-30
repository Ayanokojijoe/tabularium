/* A cena de Quem Narra: o palco, o painel de quem está escolhido e a fila. */
import { useEffect, useRef, useState } from 'react';
import { escolheArquivo, leFundo, porque } from './arquivos';
import { FichaDaAmeaca } from './Bestiario';
import {
  comFicha,
  comLance,
  daFicha,
  dePe,
  golpeia,
  ladoDe,
  LUGARES,
  moveNaFila,
  mudaCena,
  noPalco,
  ordemDaMesa,
  passaVez,
  vaiPara,
} from './cena';
import {
  acabaTurnoSozinho,
  alivia as aliviaPe,
  comecaTurno,
  comMazelas,
  custoEmPa,
  peDoTurno,
  semMazela,
  sofre as sofrePe,
} from './automacao';
import { confirma } from './Confirmacao';
import {
  AcoesDaAmeaca,
  ArmasDaPersona,
  ImagemDoPalco,
  Recebe,
  type Golpe,
  type Sofrido,
} from './Golpes';
import type { MudaFicha, MudaMesa } from './Mestre';
import { CENARIOS, Palco, Passos } from './Palco';
import { atira } from './itens';
import { comDanoFeito, novoId, PA_DO_ATAQUE } from './regras';
import { useRolagem } from './Rolagem';
import { MAZELAS } from './textos';
import type { DaMesa, Destino, Ficha, Figurante, Mesa, NaCena } from './tipos';
import { Dobra, Numero, Texto, usePalco } from './ui';
import { OpcoesDeDestino } from './Vida';

const ORDENS = [
  ['fila', 'Fila'],
  ['pront', 'Prontidão'],
  ['vel', 'Velocidade'],
] as const;

export function Cena({
  m,
  set,
  fichas,
  aoMudarFicha,
  mostravel,
  ir,
  abre,
  poe,
}: {
  m: Mesa;
  set: MudaMesa;
  fichas: DaMesa[];
  aoMudarFicha: MudaFicha;
  mostravel?: boolean | undefined;
  ir: (aba: string) => void;
  /** Abre a folha de uma Persona guardada. */
  abre: (id: string) => void;
  poe: (id: string, f: Ficha) => void;
}) {
  const { open, hb, setHb, toast } = usePalco();
  const { combate, solta, fechaDados } = useRolagem();
  const [nome, setNome] = useState('');
  const [sel, setSel] = useState('');
  const [golpe, setGolpe] = useState<Golpe | null>(null);
  const arma = (novo: Golpe | null) => {
    setGolpe(novo);
    if (novo) fechaDados?.();
  };
  /** Em quem o golpe caiu, e o PE já rolado. */
  const [caiu, setCaiu] = useState<{ golpe: Golpe; para: string; pe?: number } | null>(null);
  const todas = [...fichas, ...hb.fi];
  const donaDe = ({ ficha }: Pick<NaCena, 'ficha'>) => todas.find(({ id }) => id === ficha)?.f;
  // Entre rolar e acertar, a cena pode mudar.
  const agora = useRef({ m, donaDe });
  useEffect(() => {
    agora.current = { m, donaDe };
  });
  const mudaDona = (id: string, f: Ficha) =>
    hb.fi.some((cada) => cada.id === id)
      ? setHb((antes) => ({
          ...antes,
          fi: antes.fi.map((cada) => (cada.id === id ? { id, f } : cada)),
        }))
      : aoMudarFicha(id, f);
  const muda = (id: string, parte: Partial<NaCena>) =>
    set((antes) =>
      mudaCena(antes, (ps) => ps.map((um) => (um.id === id ? { ...um, ...parte } : um))),
    );
  /** Os PA de quem tem ficha ficam nela. */
  const mudaPa = (um: NaCena, quanto: number) => {
    const f = agora.current.donaDe(um);
    const { pa, paM } = comFicha(um, f);
    const fica = Math.max(0, Math.min(paM, pa + quanto));
    if (f && um.ficha) mudaDona(um.ficha, { ...f, pa: { ...f.pa, c: fica } });
    else muda(um.id, { pa: fica });
  };
  const ordem = ordemDaMesa(m).map((um) => comFicha(um, donaDe(um)));
  const cena = noPalco(m, todas, hb.am);
  const modo = m.ini ?? 'fila';
  const escolhido = ordem.find(({ id }) => id === sel) ?? ordem[m.vez];
  const figurante = cena.quem.find(({ id }) => id === escolhido?.id);

  const proximo = () => {
    const nova = passaVez(m, (um) => dePe(comFicha(um, donaDe(um))));
    if (nova === m) return;
    set(() => nova);
    const daVez = ordemDaMesa(nova)[nova.vez];
    const f = daVez && donaDe(daVez);
    const antes = m.rod ? ordemDaMesa(m)[m.vez] : undefined;
    const fim = antes && donaDe(antes);
    const acabou = fim && acabaTurnoSozinho(fim);
    if (fim && peDoTurno(fim)) {
      toast(`${antes.n}: ${peDoTurno(fim)} PE das Mazelas no fim do turno`);
    }
    if (f && daVez.ficha) {
      const mesma = antes?.ficha === daVez.ficha && acabou;
      mudaDona(daVez.ficha, comecaTurno(mesma || f));
    }
    if (acabou && acabou !== fim && antes.ficha && antes.ficha !== daVez?.ficha) {
      mudaDona(antes.ficha, acabou);
    }
    setSel(daVez?.id ?? '');
    setGolpe(null);
    setCaiu(null);
  };

  /** O Teste de Combate acertou: tira Proteção e, se ela acabou, rola o dano. */
  const acerta = (qual: Golpe, para: string, prot: number) => {
    const { m: mesa, donaDe: dona } = agora.current;
    const alvo = mesa.ps.find(({ id }) => id === para);
    if (!alvo) return;
    const pe = prot && alvo.prot <= prot ? solta(`Dano, ${qual.n}`, qual.d) : 0;
    const quem = mesa.ps.find(({ id }) => id === qual.de);
    const atacante = quem && dona(quem);
    if (pe && quem?.ficha && atacante) mudaDona(quem.ficha, comDanoFeito(atacante, true));
    if (dona(alvo)) {
      set((antes) => golpeia(antes, para, { prot, pe: 0, de: qual.de }));
      if (pe) setCaiu({ golpe: qual, para, pe });
    } else if (prot) set((antes) => golpeia(antes, para, { prot, pe, de: qual.de }));
    else set((antes) => comLance(antes, { de: qual.de, para, x: 'Errou', t: 'nada' }));
  };
  const mira = (um: Figurante, perto: boolean) => {
    if (!golpe) return;
    if (!perto) {
      toast('Fora do alcance. Aproxime alguém, ou escolha outra ação.');
      return;
    }
    const de = m.ps.find(({ id }) => id === golpe.de);
    const f = de && donaDe(de);
    setGolpe(null);
    if (!golpe.risco) {
      setCaiu({ golpe, para: um.id });
      return;
    }
    if (!de?.ficha || !f) return;
    const { ficha } = de;
    const { item } = golpe;
    const gasto = custoEmPa(f, PA_DO_ATAQUE);
    const atirou = item === undefined ? f : atira(f, item);
    mudaDona(ficha, { ...atirou, pa: { ...f.pa, c: Math.max(0, f.pa.c - gasto) } });
    combate(
      golpe.risco.regioes,
      golpe.risco.esp,
      {
        s: f,
        up: (_motivo, mudar) => {
          const atual = agora.current.donaDe(de);
          if (atual) mudaDona(ficha, mudar(atual));
        },
      },
      { n: um.n, acerta: (prot) => acerta(golpe, um.id, prot) },
    );
  };
  const sofre = ({ pe, regiao, mazelas }: Sofrido) => {
    if (!caiu) return;
    const { golpe: qual, para } = caiu;
    const alvo = m.ps.find(({ id }) => id === para);
    const de = m.ps.find(({ id }) => id === qual.de);
    const f = alvo && donaDe(alvo);
    if (qual.acao?.t === 'Ação' && de) mudaPa(de, -PA_DO_ATAQUE);
    if (alvo && f && alvo.ficha && (pe || mazelas.length)) {
      mudaDona(alvo.ficha, comMazelas(sofrePe(f, regiao, pe), mazelas));
    }
    set((antes) => {
      const lance = comLance(antes, {
        de: qual.de,
        para,
        x: pe
          ? `${pe} PE`
          : mazelas.length
            ? (MAZELAS.find(({ k }) => k === mazelas[0])?.n ?? '')
            : 'Errou',
        t: pe || mazelas.length ? 'dano' : 'nada',
      });
      if (f || !alvo) return lance;
      const nomes = MAZELAS.filter(({ k }) => mazelas.includes(k)).map(({ n }) => n);
      return {
        ...lance,
        ps: lance.ps.map((um) =>
          um.id === para
            ? {
                ...um,
                pe: Math.min(um.lim, um.pe + pe),
                maz: [...new Set([...um.maz, ...nomes])],
              }
            : um,
        ),
      };
    });
    setCaiu(null);
  };

  const alvoDoGolpe = caiu && ordem.find(({ id }) => id === caiu.para);
  return (
    <div className="cena">
      <Palco
        cena={cena}
        sel={escolhido?.id ?? ''}
        aoEscolher={(id) => {
          setSel(id);
          setGolpe(null);
        }}
        mira={golpe}
        aoMirar={mira}
        aoMover={(id, lugar, lado) => set((antes) => vaiPara(antes, id, lugar, lado))}
        topo={
          <>
            <button className="tbtn forte" disabled={!m.ps.length} onClick={proximo}>
              {m.rod ? 'Próximo' : 'Começar'}
            </button>
            {mostravel && (
              <button
                className={`tbtn${m.vis ? ' on' : ''}`}
                aria-pressed={!!m.vis}
                disabled={!m.ps.length}
                onClick={() => set((antes) => ({ ...antes, vis: !antes.vis }))}
              >
                {m.vis ? 'Jogadores veem o palco' : 'Mostrar aos jogadores'}
              </button>
            )}
          </>
        }
      >
        {caiu && alvoDoGolpe ? (
          <Recebe
            key={`${caiu.para}${caiu.golpe.n}`}
            golpe={caiu.golpe}
            nome={alvoDoGolpe.n}
            f={donaDe(alvoDoGolpe)}
            comeca={caiu.pe ?? 0}
            aplica={sofre}
            desiste={() => setCaiu(null)}
          />
        ) : escolhido && figurante ? (
          <div className="ficante">
            <div>
              <div className="linha">
                <b className="tit cresce">{escolhido.n}</b>
                {escolhido.b && (
                  <button
                    className="espb largo"
                    onClick={() =>
                      escolhido.b && open(<FichaDaAmeaca b={escolhido.b} p={escolhido} />)
                    }
                  >
                    Ficha
                  </button>
                )}
                {hb.fi.some(({ id }) => id === escolhido.ficha) && (
                  <button
                    className="espb largo"
                    onClick={() => escolhido.ficha && abre(escolhido.ficha)}
                  >
                    Folha
                  </button>
                )}
              </div>
              <Medidor
                p={escolhido}
                f={donaDe(escolhido)}
                muda={(parte) => muda(escolhido.id, parte)}
                mudaPa={(quanto) => mudaPa(escolhido, quanto)}
                mudaFicha={(ficha) => escolhido.ficha && mudaDona(escolhido.ficha, ficha)}
              />
              <Texto
                aria-label={`Anotação de ${escolhido.n}`}
                placeholder="anotação"
                v={escolhido.ob}
                on={(ob) => muda(escolhido.id, { ob })}
              />
            </div>
            <div>
              {donaDe(escolhido) ? (
                <ArmasDaPersona
                  key={escolhido.id}
                  id={escolhido.id}
                  f={donaDe(escolhido)!}
                  golpe={golpe}
                  arma={arma}
                />
              ) : escolhido.b ? (
                <AcoesDaAmeaca
                  id={escolhido.id}
                  b={escolhido.b}
                  golpe={golpe}
                  arma={(novo) => {
                    arma(novo);
                    // Sem alvo no palco: só rola.
                    if (novo && !figurante.lugar) toast('Está na reserva: ponha no palco antes.');
                  }}
                />
              ) : null}
              <div className="sub">Lugar no palco</div>
              <div className="linha">
                <Passos
                  um={figurante}
                  move={(lugar) => set((antes) => vaiPara(antes, escolhido.id, lugar))}
                />
                {figurante.lugar > 0 && (
                  <button
                    className="espb largo"
                    onClick={() => set((antes) => vaiPara(antes, escolhido.id, 0))}
                  >
                    Reserva
                  </button>
                )}
                <button
                  className="espb largo"
                  onClick={() =>
                    set((antes) => {
                      const lado = ladoDe(escolhido) ? 0 : 1;
                      const cheios = antes.ps.filter((um) => ladoDe(um) === lado);
                      const livre =
                        Array.from({ length: LUGARES }, (_, i) => i + 1).find(
                          (lugar) => !cheios.some((um) => um.lugar === lugar),
                        ) ?? 0;
                      return vaiPara(antes, escolhido.id, livre, lado);
                    })
                  }
                >
                  Trocar de lado
                </button>
                <button
                  className="espb largo"
                  aria-pressed={!!escolhido.vira}
                  onClick={() => muda(escolhido.id, { vira: !escolhido.vira })}
                >
                  Virar
                </button>
                <ImagemDoPalco
                  tem={!!(donaDe(escolhido) ? donaDe(escolhido)?.corpo : escolhido.corpo)}
                  on={(corpo) => {
                    const f = donaDe(escolhido);
                    if (f && escolhido.ficha) mudaDona(escolhido.ficha, { ...f, corpo });
                    else muda(escolhido.id, { corpo });
                  }}
                />
              </div>
            </div>
          </div>
        ) : (
          <div className="linha">
            <span>Ninguém na cena.</span>
            <button className="tbtn" onClick={() => ir('am')}>
              Escolher Ameaças
            </button>
          </div>
        )}
      </Palco>
      <div className="cenagrade">
        <div>
          <div className="linha" role="group" aria-label="Ordem dos turnos">
            <span className="fraco">Ordem por:</span>
            {ORDENS.map(([chave, rotulo]) => (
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
          {ordem.map((um, i) => (
            <div
              key={um.id}
              className={`nacena linha${m.rod && i === m.vez ? ' vez' : ''}${dePe(um) ? '' : ' fora'}`}
              role="group"
              aria-label={um.n}
            >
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
              ) : modo === 'pront' ? (
                <Numero
                  className="curtinho"
                  title="Prontidão"
                  aria-label={`Prontidão de ${um.n}`}
                  v={um.pront}
                  on={(pront) => muda(um.id, { pront })}
                />
              ) : (
                <Numero
                  className="curtinho"
                  title="Velocidade"
                  aria-label={`Velocidade de ${um.n}`}
                  v={um.vel ?? 0}
                  on={(vel) => muda(um.id, { vel })}
                />
              )}
              <button
                className="cresce nomeNaCena"
                aria-pressed={um.id === escolhido?.id}
                onClick={() => setSel(um.id)}
              >
                {um.n}
              </button>
              <span className="fraco">
                Estresse {um.pe}/{um.lim}
              </span>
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
          ))}
          {m.ps.length > 0 && (
            <div className="linha">
              {m.rod > 0 && (
                <button
                  className="espb largo"
                  onClick={() => set((antes) => ({ ...antes, rod: 0, vez: 0 }))}
                >
                  Zerar as rodadas
                </button>
              )}
              <button
                className="espb largo perigo"
                onClick={async () => {
                  if (
                    await confirma({
                      title: 'Limpar a cena?',
                      message: 'Tira todo mundo e zera as rodadas.',
                      confirmLabel: 'Limpar',
                      danger: true,
                    })
                  ) {
                    set((antes) => ({ ...antes, ps: [], vez: 0, rod: 0, lance: undefined }));
                  }
                }}
              >
                Limpar a cena
              </button>
            </div>
          )}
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
              {fichas.some(({ id }) => !m.ps.some(({ ficha }) => ficha === id)) && (
                <button
                  className="espb largo forte"
                  onClick={() =>
                    set((antes) =>
                      mudaCena(antes, (ps) => [
                        ...ps,
                        ...fichas
                          .filter(({ id }) => !ps.some(({ ficha }) => ficha === id))
                          .map(({ id, f }) => daFicha(id, f, novoId())),
                      ]),
                    )
                  }
                >
                  Pôr todos
                </button>
              )}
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
          <Dobra t="Cenário do palco" className="solta">
            <div className="linha">
              {CENARIOS.map(([chave, rotulo]) => (
                <button
                  key={chave}
                  className={`espb largo${(m.fundo ?? '') === chave ? ' on' : ''}`}
                  aria-pressed={(m.fundo ?? '') === chave}
                  onClick={() => set((antes) => ({ ...antes, fundo: chave }))}
                >
                  {rotulo}
                </button>
              ))}
              <button
                className={`espb largo${m.fundo?.startsWith('data:') ? ' on' : ''}`}
                onClick={async () => {
                  const foto = await escolheArquivo('image/*');
                  if (!foto) return;
                  try {
                    const fundo = await leFundo(foto);
                    set((antes) => ({ ...antes, fundo }));
                  } catch (erro) {
                    toast(porque(erro));
                  }
                }}
              >
                Minha foto
              </button>
            </div>
          </Dobra>
        </div>
      </div>
    </div>
  );
}

/** Estresse, Proteção, PA e mazelas de quem está na cena. */
function Medidor({
  p,
  f,
  muda,
  mudaPa,
  mudaFicha,
}: {
  p: NaCena;
  f: Ficha | undefined;
  muda: (parte: Partial<NaCena>) => void;
  mudaPa: (quanto: number) => void;
  mudaFicha: (ficha: Ficha) => void;
}) {
  const [quanto, setQuanto] = useState(0);
  const [regiao, setRegiao] = useState<Destino>('torso');
  const aplica = (pe: number) => {
    if (f && pe > 0) mudaFicha(sofrePe(f, regiao, pe));
    else if (f) mudaFicha(aliviaPe(f, regiao, -pe));
    else muda({ pe: Math.max(0, Math.min(p.lim, p.pe + pe)) });
    setQuanto(0);
  };
  const conta = (nome: string, valor: number, maximo: number, soma: (quanto: number) => void) => (
    <span className="mini" role="group" aria-label={`${nome} de ${p.n}`}>
      {nome}
      <button aria-label={`${nome} de ${p.n}: menos 1`} disabled={!valor} onClick={() => soma(-1)}>
        −
      </button>
      <b>
        {valor}/{maximo}
      </b>
      <button
        aria-label={`${nome} de ${p.n}: mais 1`}
        disabled={valor >= maximo}
        onClick={() => soma(1)}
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
            onChange={(evento) => setRegiao(evento.target.value as Destino)}
          >
            <OpcoesDeDestino s={f} />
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
        {conta('Proteção', p.prot, Math.max(p.prot, p.protM), (quanto) =>
          muda({ prot: p.prot + quanto }),
        )}
        {conta('PA', p.pa, p.paM, mudaPa)}
        <select
          className="curto"
          aria-label={`Pôr mazela em ${p.n}`}
          value=""
          onChange={(evento) => {
            const { value } = evento.target;
            if (f) mudaFicha(comMazelas(f, [value]));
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
              if (f) mudaFicha(semMazela(f, chave));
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
