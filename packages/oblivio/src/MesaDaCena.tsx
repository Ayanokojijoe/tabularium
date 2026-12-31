/* A cena de Quem Narra: o palco, o painel de quem está escolhido e a fila. */
import { Fragment, useEffect, useRef, useState } from 'react';
import { escolheArquivo, leFundo, porque } from './arquivos';
import { FichaDaAmeaca } from './Bestiario';
import {
  comFicha,
  comLance,
  comVelocidades,
  dePe,
  empurra,
  golpeia,
  ladoDe,
  LUGARES,
  moveNaFila,
  mudaCena,
  noPalco,
  ordemDaMesa,
  passaVez,
  poeNoAr,
  poePersona,
  tiraDoAr,
  tiraDaCena,
  vaiPara,
  type Onde,
} from './cena';
import {
  acabaTurnoSozinho,
  alivia as aliviaPe,
  comecaTurno,
  comMazelas,
  custoEmPa,
  peDoTurno,
  poeDePe,
  escudoEmGuarda,
  salvaguarda,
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
import { escolheAtaque } from './instinto';
import { cenario, CENARIOS, Imagem, Palco, Passos } from './Palco';
import { PorNoPalco, type Quais } from './PorNoPalco';
import { atira } from './itens';
import { dado } from './dados';
import { regioesQueRestam } from './ameacas';
import { comDanoFeito, novoId, PA_DO_ATAQUE, partesDe } from './regras';
import { useRolagem } from './Rolagem';
import { MAZELAS } from './textos';
import type { DaMesa, Destino, Ficha, Figurante, GolpeNoAr, Mesa, NaCena } from './tipos';
import { Dobra, Janela, Numero, Texto, usePalco } from './ui';
import { OpcoesDeDestino } from './Vida';

const ORDENS = [
  ['vel', 'Velocidade'],
  ['pront', 'Prontidão'],
  ['fila', 'Fila à mão'],
] as const;

/** Um golpe que espera quem joga. Se a pessoa demorar, Quem Narra resolve por ela. */
function NoAr({
  golpe,
  nome,
  f,
  aplica,
  cancela,
}: {
  golpe: GolpeNoAr;
  nome: string;
  f: Ficha;
  aplica: (onde: Destino) => void;
  cancela: () => void;
}) {
  const escudo = escudoEmGuarda(f);
  const [onde, setOnde] = useState<Destino>(() => {
    if (escudo >= 0) return `item:${escudo}`;
    const partes = partesDe(f);
    return partes[dado(partes.length || 1) - 1]?.k ?? 'torso';
  });
  return (
    <div className="recebe noAr linha" role="status">
      <span className="cresce">
        <b>{nome}</b> está escolhendo onde recebe {golpe.pe} PE ({golpe.g}).
      </span>
      <select
        className="curto"
        aria-label={`Onde ${nome} recebe`}
        value={onde}
        onChange={(evento) => setOnde(evento.target.value as Destino)}
      >
        <OpcoesDeDestino s={f} />
      </select>
      <button className="tbtn" onClick={() => aplica(onde)}>
        Resolver aqui
      </button>
      <button className="tbtn" onClick={cancela}>
        Cancelar o golpe
      </button>
    </div>
  );
}

export function Cena({
  m,
  set,
  fichas,
  aoMudarFicha,
  mostravel,
  ir,
  abre,
  guardadas,
  escolhem,
}: {
  m: Mesa;
  set: MudaMesa;
  fichas: DaMesa[];
  aoMudarFicha: MudaFicha;
  mostravel?: boolean | undefined;
  ir: (aba: string) => void;
  guardadas: readonly DaMesa[];
  /** De quem escolhe, na própria ficha, onde recebe os golpes. */
  escolhem: readonly string[];
  /** Abre a folha de uma Persona guardada. */
  abre: (id: string) => void;
}) {
  const { open, hb, setHb, toast } = usePalco();
  const { combate, ataca, solta, fechaDados } = useRolagem();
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
  const cena = noPalco(m, todas, hb.am);
  const agora = useRef({ m, donaDe, cena });
  useEffect(() => {
    agora.current = { m, donaDe, cena };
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
  const modo = m.ini ?? 'vel';
  const escolhido = ordem.find(({ id }) => id === sel) ?? ordem[m.vez];
  const figurante = cena.quem.find(({ id }) => id === escolhido?.id);

  const levanta = (um: NaCena) => {
    const f = donaDe(um);
    if (f && um.ficha) mudaDona(um.ficha, poeDePe(f));
    else muda(um.id, { pe: Math.floor(um.lim / 2) });
  };
  /** Quem está na mesa e ainda não entrou. */
  const deFora = fichas.filter(({ id }) => !m.ps.some(({ ficha }) => ficha === id));

  const proximo = () => {
    const vira = (mesa: Mesa) =>
      passaVez(
        mesa,
        (um) => dePe(comFicha(um, donaDe(um))),
        (um) => comFicha(um, donaDe(um)).protM,
      );
    let nova = vira(m);
    if (nova === m) return;
    // A cada rodada a ordem é refeita com a Velocidade de agora. No meio dela, ninguém muda de lugar.
    if (nova.rod !== m.rod) nova = vira({ ...comVelocidades(m, donaDe), vez: m.ps.length - 1 });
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
    setFeito('');
    if (m.auto && daVez?.b) {
      clearTimeout(espera.current);
      espera.current = window.setTimeout(() => ageSozinha(daVez.id), 900);
    }
  };
  const espera = useRef(0);
  const escolhe = (ficha: string | undefined) => !!m.vis && !!ficha && escolhem.includes(ficha);
  const tira = (id: string) => {
    // Na vez de quem sai, o turno acaba como sempre, e começa o do próximo.
    if (m.rod && ordemDaMesa(m)[m.vez]?.id === id) proximo();
    set((antes) => tiraDaCena(antes, id));
    setGolpe(null);
    setCaiu(null);
  };
  useEffect(() => () => clearTimeout(espera.current), []);

  /** A Ameaça escolhe o ataque e o alvo, rola e causa o PE. */
  const [feito, setFeito] = useState('');
  const ageSozinha = (id: string) => {
    const { m: mesa, donaDe: dona, cena: noAgora } = agora.current;
    const um = mesa.ps.find((cada) => cada.id === id);
    const eu = noAgora.quem.find((cada) => cada.id === id);
    if (!um?.b || !eu || eu.caiu) return;
    if (um.pa < PA_DO_ATAQUE) return toast(`${um.n} está sem PA.`);
    const escolha = escolheAtaque(um.b, eu, noAgora.quem);
    if (!escolha) return toast(`${um.n} não alcança ninguém.`);
    const { acao, alvo } = escolha;
    const f = dona(alvo);
    const prot = mesa.ps.find((cada) => cada.id === alvo.id)?.prot ?? 0;
    const zona = f?.maz.nochao || f?.maz.juramorte ? 'reduzida' : 'normal';
    const tira = prot ? ataca(acao.n, regioesQueRestam(um.b, um.pe), zona, true) : 0;
    const pe = tira >= prot ? solta(`${acao.n} em ${alvo.n}`, acao.d, true) : 0;
    const partes = f ? partesDe(f) : [];
    const escudo = f ? escudoEmGuarda(f) : -1;
    const sofrido: Sofrido = {
      pe: Math.max(0, pe - (f ? salvaguarda(f) : 0)),
      regiao: escolhe(alvo.ficha)
        ? 'escolhe'
        : escudo >= 0
          ? `item:${escudo}`
          : (partes[dado(partes.length || 1) - 1]?.k ?? 'torso'),
      mazelas: [],
      prot: tira,
    };
    aplica({ de: id, n: acao.n, d: acao.d, al: acao.al, acao }, alvo.id, sofrido);
    fechaDados?.();
    const causa = [tira && `tirou ${tira} de Proteção`, pe && `causou ${sofrido.pe} PE`]
      .filter(Boolean)
      .join(' e ');
    setFeito(
      `${um.n} usou ${acao.n} em ${alvo.n}: ${causa || 'errou'}.${
        pe && acao.x ? ` ${acao.te ? `${alvo.n} testa ${acao.te}. ` : ''}${acao.x}` : ''
      }`,
    );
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
      set((antes) => golpeia(antes, para, { prot, pe: 0, de: qual.de, g: qual.n }));
      if (pe) setCaiu({ golpe: qual, para, pe });
    } else if (prot) set((antes) => golpeia(antes, para, { prot, pe, de: qual.de, g: qual.n }));
    else set((antes) => comLance(antes, { de: qual.de, para, g: qual.n, x: 'Errou', t: 'nada' }));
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
  const aplica = (
    qual: Golpe,
    para: string,
    { pe, regiao, mazelas, prot, empurra: quanto = 0 }: Sofrido,
  ) => {
    const { m: mesa, donaDe: dona } = agora.current;
    const alvo = mesa.ps.find(({ id }) => id === para);
    const de = mesa.ps.find(({ id }) => id === qual.de);
    const f = alvo && dona(alvo);
    if (qual.acao?.t === 'Ação' && de) mudaPa(de, -PA_DO_ATAQUE);
    // Sem PE não há o que escolher.
    const adia = regiao === 'escolhe' && pe > 0;
    if (alvo && f && alvo.ficha && !adia && (pe || mazelas.length)) {
      const onde = regiao === 'escolhe' ? 'torso' : regiao;
      mudaDona(alvo.ficha, comMazelas(sofrePe(f, onde, pe), mazelas));
    }
    set((mesaDeAgora) => {
      const naFila = empurra(mesaDeAgora, para, quanto);
      const atual = adia
        ? poeNoAr(naFila, { de: de?.n ?? '', g: qual.n, para, pe, maz: mazelas })
        : naFila;
      const antes = prot
        ? {
            ...atual,
            ps: atual.ps.map((um) =>
              um.id === para ? { ...um, prot: Math.max(0, um.prot - prot) } : um,
            ),
          }
        : atual;
      const lance = comLance(antes, {
        de: qual.de,
        para,
        g: qual.n,
        x: pe
          ? `${pe} PE`
          : mazelas.length
            ? (MAZELAS.find(({ k }) => k === mazelas[0])?.n ?? '')
            : prot
              ? `−${prot} Prot.`
              : quanto
                ? quanto > 0
                  ? 'Empurrado'
                  : 'Puxado'
                : 'Errou',
        t: pe || mazelas.length ? 'dano' : prot ? 'protecao' : 'nada',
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
  };

  const poeNoPalco = (ini: Quais, onde?: Onde) =>
    open(
      <PorNoPalco
        fichas={fichas}
        guardadas={guardadas}
        naCena={m.ps.map(({ ficha }) => ficha)}
        set={set}
        ini={ini}
        onde={onde}
      />,
    );
  const alvoDoGolpe = caiu && ordem.find(({ id }) => id === caiu.para);
  return (
    <div className="cena">
      {deFora.length > 0 && (
        <div className="linha deFora" role="group" aria-label="Quem joga e está fora da cena">
          <span className="fraco">Fora da cena:</span>
          {deFora.map(({ id, f }) => (
            <button
              key={id}
              className="tbtn forte"
              onClick={() => set((antes) => poePersona(antes, id, f))}
            >
              + {f.nome || 'Sem nome'}
            </button>
          ))}
        </div>
      )}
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
        aoPor={(lugar, lado) => poeNoPalco(lado ? 'ameacas' : 'gente', { lugar, lado })}
        topo={
          <>
            <button className="tbtn" onClick={() => poeNoPalco('gente')}>
              + Personagem
            </button>
            <button className="tbtn" onClick={() => poeNoPalco('ameacas')}>
              + Monstro
            </button>
            <button
              className="tbtn"
              onClick={() =>
                open(
                  <EscolheCenario
                    fundo={m.fundo ?? ''}
                    on={(fundo) => set((antes) => ({ ...antes, fundo }))}
                  />,
                )
              }
            >
              Cenário
            </button>
            <button className="tbtn forte" disabled={!m.ps.length} onClick={proximo}>
              {m.rod ? 'Próximo' : 'Começar'}
            </button>
            {mostravel && (
              <button
                className={`tbtn${m.vis ? ' on' : ''}`}
                aria-pressed={!!m.vis}
                title={m.vis ? 'Toque para esconder' : undefined}
                onClick={() => set((antes) => ({ ...antes, vis: !antes.vis }))}
              >
                {m.vis ? 'Jogadores veem o palco' : 'Mostrar aos jogadores'}
              </button>
            )}
          </>
        }
      >
        {m.noAr?.map((golpe) => {
          const um = ordem.find(({ id }) => id === golpe.para);
          const f = um && donaDe(um);
          if (!um?.ficha || !f) return null;
          const { ficha } = um;
          return (
            <NoAr
              key={golpe.id}
              golpe={golpe}
              nome={um.n}
              f={f}
              aplica={(onde) => {
                mudaDona(ficha, comMazelas(sofrePe(f, onde, golpe.pe), golpe.maz));
                set((antes) => tiraDoAr(antes, golpe.id));
              }}
              cancela={() => set((antes) => tiraDoAr(antes, golpe.id))}
            />
          );
        })}
        {caiu && alvoDoGolpe ? (
          <Recebe
            key={`${caiu.para}${caiu.golpe.n}`}
            golpe={caiu.golpe}
            nome={alvoDoGolpe.n}
            f={donaDe(alvoDoGolpe)}
            prot={alvoDoGolpe.prot}
            comeca={caiu.pe ?? 0}
            escolhe={escolhe(alvoDoGolpe.ficha)}
            aplica={(sofrido) => {
              aplica(caiu.golpe, caiu.para, sofrido);
              setCaiu(null);
            }}
            desiste={() => setCaiu(null)}
          />
        ) : escolhido && figurante ? (
          <>
            {feito && (
              <p className="texto" role="status">
                {feito}
              </p>
            )}
            {!golpe && (
              <p className="passo" role="status">
                {!m.rod
                  ? 'Ponha todos nos lugares e toque em Começar.'
                  : escolhido.id === cena.vez
                    ? `Vez de ${escolhido.n}: escolha o que fazer e toque no alvo. No fim, Próximo.`
                    : `Vendo ${escolhido.n}. A vez é de ${ordem[m.vez]?.n}.`}
              </p>
            )}
            <div className="ficante">
              <div>
                <div className="linha">
                  <span className="rosto" style={{ borderColor: figurante.cor }}>
                    <Imagem um={figurante} />
                  </span>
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
                {donaDe(escolhido) ? (
                  <ArmasDaPersona
                    key={escolhido.id}
                    id={escolhido.id}
                    f={donaDe(escolhido)!}
                    golpe={golpe}
                    arma={arma}
                  />
                ) : escolhido.b ? (
                  <>
                    <AcoesDaAmeaca
                      id={escolhido.id}
                      b={escolhido.b}
                      pe={escolhido.pe}
                      golpe={golpe}
                      arma={(novo) => {
                        arma(novo);
                        // Sem alvo no palco: só rola.
                        if (novo && !figurante.lugar)
                          toast('Está na reserva: ponha no palco antes.');
                      }}
                    />
                    <div className="linha">
                      <button
                        className="tbtn forte"
                        title="Escolhe o ataque e o alvo, rola e causa o PE"
                        onClick={() => ageSozinha(escolhido.id)}
                      >
                        Atacar sozinho
                      </button>
                      <button
                        className={`espb largo${m.auto ? ' on' : ''}`}
                        aria-pressed={!!m.auto}
                        onClick={() => set((antes) => ({ ...antes, auto: !antes.auto }))}
                      >
                        {m.auto ? '✓ ' : ''}Monstros atacam sozinhos na vez deles
                      </button>
                    </div>
                  </>
                ) : null}
              </div>
              <div>
                <Medidor
                  parte="pe"
                  p={escolhido}
                  f={donaDe(escolhido)}
                  muda={(parte) => muda(escolhido.id, parte)}
                  mudaPa={(quanto) => mudaPa(escolhido, quanto)}
                  mudaFicha={(ficha) => escolhido.ficha && mudaDona(escolhido.ficha, ficha)}
                />
                <div className="linha">
                  <Passos
                    um={figurante}
                    cena={cena}
                    move={(lugar) => set((antes) => vaiPara(antes, escolhido.id, lugar))}
                  />
                  <ImagemDoPalco
                    tem={cena.quem.find(({ id }) => id === escolhido.id)?.corpo}
                    retrato={cena.quem.find(({ id }) => id === escolhido.id)?.foto}
                    arte={figurante.ic}
                    cor={cena.quem.find(({ id }) => id === escolhido.id)?.cor}
                    on={(corpo) => {
                      const f = donaDe(escolhido);
                      if (f && escolhido.ficha) mudaDona(escolhido.ficha, { ...f, corpo });
                      else muda(escolhido.id, { corpo });
                    }}
                  />
                  <button className="espb largo" onClick={() => tira(escolhido.id)}>
                    Tirar da cena
                  </button>
                </div>
                <div className="linha" role="group" aria-label="A figura no palco">
                  <button
                    className={`espb largo${escolhido.vira ? ' on' : ''}`}
                    aria-pressed={!!escolhido.vira}
                    onClick={() => muda(escolhido.id, { vira: !escolhido.vira })}
                  >
                    ⇄ Inverter
                  </button>
                  {figurante.caiu && (
                    <button
                      className="espb largo forte"
                      title="Tira metade do PE que o derrubou"
                      onClick={() => levanta(escolhido)}
                    >
                      ↑ Levantar
                    </button>
                  )}
                </div>
                <div className="ajuste">
                  {(
                    [
                      ['esc', 'Tamanho', 50, 200, 100],
                      ['alt', 'Altura do chão', 0, 50, 0],
                    ] as const
                  ).map(([chave, rotulo, min, max, normal]) => (
                    <Fragment key={chave}>
                      <span>{rotulo}</span>
                      <input
                        type="range"
                        aria-label={`${rotulo} de ${escolhido.n}`}
                        min={min}
                        max={max}
                        step={5}
                        value={escolhido[chave] ?? normal}
                        onChange={({ target }) => {
                          const v = Number(target.value);
                          muda(escolhido.id, { [chave]: v === normal ? undefined : v });
                        }}
                      />
                      <span>{escolhido[chave] ?? normal}%</span>
                    </Fragment>
                  ))}
                </div>
                <Dobra t="Mais opções" className="solta">
                  <Medidor
                    parte="mais"
                    p={escolhido}
                    f={donaDe(escolhido)}
                    muda={(parte) => muda(escolhido.id, parte)}
                    mudaPa={(quanto) => mudaPa(escolhido, quanto)}
                    mudaFicha={(ficha) => escolhido.ficha && mudaDona(escolhido.ficha, ficha)}
                  />
                  <div className="linha">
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
                  </div>
                  <Texto
                    aria-label={`Anotação de ${escolhido.n}`}
                    placeholder="anotação"
                    v={escolhido.ob}
                    on={(ob) => muda(escolhido.id, { ob })}
                  />
                </Dobra>
              </div>
            </div>
          </>
        ) : (
          <div className="linha">
            <span>Ninguém na cena. Toque num + para pôr alguém.</span>
            <button className="tbtn" onClick={() => ir('am')}>
              Ver todas as Ameaças
            </button>
          </div>
        )}
      </Palco>
      <Dobra t="Ordem dos turnos" className="solta">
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
                ) : donaDe(um) ? (
                  <b className="curtinho" title="Está na ficha">
                    {modo === 'pront' ? um.pront : (um.vel ?? 0)}
                  </b>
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
                  onClick={() => tira(um.id)}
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
                    Encerrar o combate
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
                      set((antes) => ({
                        ...antes,
                        ps: [],
                        noAr: [],
                        vez: 0,
                        rod: 0,
                        lance: undefined,
                      }));
                    }
                  }}
                >
                  Limpar a cena
                </button>
              </div>
            )}
          </div>
          <div>
            <div className="linha">
              <Texto
                className="cresce"
                aria-label="Outro nome"
                placeholder="alguém sem ficha"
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
          </div>
        </div>
      </Dobra>
    </div>
  );
}

/** O fundo do palco: um dos prontos, ou uma foto. */
function EscolheCenario({ fundo, on }: { fundo: string; on: (fundo: string) => void }) {
  const { close, toast } = usePalco();
  const poe = (qual: string) => {
    on(qual);
    close();
  };
  return (
    <Janela
      t="Cenário"
      w={760}
      pe={
        <button
          className="tbtn forte"
          onClick={async () => {
            const foto = await escolheArquivo('image/*');
            if (!foto) return;
            try {
              poe(await leFundo(foto));
            } catch (erro) {
              toast(porque(erro));
            }
          }}
        >
          Usar minha imagem
        </button>
      }
    >
      <div className="cenarios">
        {fundo.startsWith('data:') && (
          <button className="on" aria-pressed onClick={close}>
            <img src={fundo} alt="" />
            Minha imagem
          </button>
        )}
        {CENARIOS.map(([chave, nome]) => (
          <button
            key={chave}
            className={fundo === chave ? 'on' : ''}
            aria-pressed={fundo === chave}
            onClick={() => poe(chave)}
          >
            {chave ? <img src={cenario(chave)} alt="" /> : <span />}
            {nome}
          </button>
        ))}
      </div>
    </Janela>
  );
}

/** Estresse, Proteção, PA e mazelas de quem está na cena. */
function Medidor({
  parte,
  p,
  f,
  muda,
  mudaPa,
  mudaFicha,
}: {
  /** O Estresse, que se usa sempre, ou o resto. */
  parte: 'pe' | 'mais';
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
  if (parte === 'pe') {
    return (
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
    );
  }
  return (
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
  );
}
