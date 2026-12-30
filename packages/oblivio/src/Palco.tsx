/* O palco: as duas fileiras frente a frente, com quatro lugares fixos de cada lado. */
import { useEffect, useState, type CSSProperties, type DragEvent, type ReactNode } from 'react';
import { alcanceDe, distancia, LUGARES } from './cena';
import ICONES from './icones';
import { arteDoPapel, figura } from './imagens';
import { PAPEIS } from './papeis';
import { MAZELAS } from './textos';
import type { CenaNoPalco, Figurante, Lado, Lance, Medida } from './tipos';
import { Desenho, Figura } from './ui';

/** Os cenários. */
export const CENARIOS: readonly (readonly [chave: string, nome: string, desenho: string])[] = [
  ['masmorra', 'Masmorra', 'bg_masmorra'],
  ['', 'Escuro', ''],
  ['tunel', 'Túnel', 'bg_medieval_b'],
  ['estrada', 'Estrada', 'bg_estrada2'],
  ['farol', 'Farol', 'bg_arkham'],
  ['mar', 'Mar', 'bg_pirata'],
  ['templo', 'Templo', 'bg_higanbana'],
  ['bosque', 'Cerejeiras', 'bg_sakura'],
  ['serra', 'Serra', 'bg_dunwich'],
  ['sangue', 'Sangue', 'bg_hemogeia'],
  ['fundo', 'Fundo do mar', 'bg_talasso2'],
  ['nevoa', 'Névoa', 'bg_vortice'],
  ['vazio', 'Vazio', 'bg_entropia'],
];
export const cenario = (fundo: string) => {
  if (fundo.startsWith('data:')) return fundo;
  const desenho = CENARIOS.find(([chave]) => chave === fundo)?.[2];
  return desenho ? figura(desenho) : '';
};

/** Uma ação esperando em quem vai cair. */
export interface Mira {
  de: string;
  n: string;
  al: string;
}

/** Quem está sem imagem: uma silhueta de capa, com o desenho do Papel, ou a da Ameaça. */
function Silhueta({ ic }: { ic: string }) {
  const papel = PAPEIS.find(({ k }) => k === ic);
  if (!papel && ic !== 'pessoa' && ICONES[ic]) {
    return (
      <span className="vulto">
        <Figura n={ic} s={512} />
      </span>
    );
  }
  return (
    <span className="vulto gente">
      <svg viewBox="0 0 100 200" aria-hidden="true">
        <path
          fill="currentColor"
          d="M50 4c-13 0-20 10-20 22 0 7 2 12 5 16-12 5-19 13-22 27L6 128c-1 6 2 9 7 8l6-1-5 56c0 4 2 6 6 6h14l5-34h22l5 34h14c4 0 6-2 6-6l-5-56 6 1c5 1 8-2 7-8l-7-59c-3-14-10-22-22-27 3-4 5-9 5-16C70 14 63 4 50 4z"
        />
        <path fill="#0009" d="M50 12c-8 0-13 7-13 15s5 14 13 14 13-6 13-14-5-15-13-15z" />
        <path
          fill="none"
          stroke="#0007"
          strokeWidth="2"
          d="M36 44c5 5 23 5 28 0M50 48v106M28 74l-6 58M72 74l6 58"
        />
      </svg>
      {papel && <Desenho n={papel.img} />}
    </span>
  );
}

export function Imagem({ um }: { um: Figurante }) {
  if (um.corpo) {
    return (
      <img
        className={`corpo${um.corpo.startsWith('data:image/jpeg') ? ' inteira' : ''}`}
        src={um.corpo}
        alt=""
        draggable={false}
      />
    );
  }
  const arte = arteDoPapel(um.ic);
  if (arte) return <img className="corpo arte" src={arte} alt="" draggable={false} />;
  return um.foto ? (
    <img className="moldura" src={um.foto} alt="" draggable={false} />
  ) : (
    <Silhueta ic={um.ic} />
  );
}

/** A figura do Papel olha para o outro lado, se for do lado de lá. */
const olhaParaTras = (um: Figurante) =>
  !!um.vira !== (um.lado === 1 && !um.corpo && !!arteDoPapel(um.ic));

/** O golpe de perto: quem bate e quem leva crescem na frente de tudo, e o resto escurece. */
function Duelo({ de, para, lance }: { de: Figurante; para: Figurante; lance: Lance }) {
  return (
    <div className={`duelo ${lance.t}`} aria-hidden="true">
      {lance.g && <span className="golpeDe">{lance.g}</span>}
      {[de, para].map((um) => (
        <span
          key={um.id}
          className={`lutador l${um.lado} ${um === de ? 'bate' : 'leva'}`}
          style={{ '--gc': um.cor } as CSSProperties}
        >
          <span className={`imagem${olhaParaTras(um) ? ' vira' : ''}`}>
            <Imagem um={um} />
          </span>
          {um === para && <b>{lance.x}</b>}
        </span>
      ))}
    </div>
  );
}

/** Que lugares da fila do alvo o alcance pega. */
export function Casas({ al }: { al: string }) {
  const ate = alcanceDe(al);
  return (
    <span className="casas" title={`Alcance ${al || 'livre'}`}>
      {[1, 2, 3, 4].map((lugar) => (
        <i key={lugar} className={lugar <= ate ? 'on' : ''} />
      ))}
    </span>
  );
}

const Barra = ({ m, nome }: { m: Medida; nome: string }) => (
  <span
    className={`fita${m.v * 4 >= m.m * 3 ? ' perto' : ''}`}
    role="meter"
    aria-label={nome}
    aria-valuenow={m.v}
    aria-valuemin={0}
    aria-valuemax={m.m}
  >
    <i style={{ width: `${Math.min(100, (m.v / Math.max(1, m.m)) * 100)}%` }} />
    <b>
      {m.v}/{m.m}
    </b>
  </span>
);

function Placa({ um }: { um: Figurante }) {
  return (
    <span className="placa">
      <b className="quem">{um.n}</b>
      {um.pe ? (
        <Barra m={um.pe} nome={`Estresse de ${um.n}, no palco`} />
      ) : (
        um.estado && (
          <span className="fita estado">
            <i style={{ width: `${um.estado.parte * 100}%` }} />
            <b>{um.estado.x}</b>
          </span>
        )
      )}
      <span className="miudos">
        {um.prot ? (
          <span title="Proteção">
            <Desenho n="asp_protecao" /> {um.prot.v}
          </span>
        ) : (
          um.aberto && <span title="O próximo golpe causa PE">Sem Prot.</span>
        )}
        {um.pa && (
          <span className="pas" title={`${um.pa.v} de ${um.pa.m} PA`}>
            {Array.from({ length: Math.min(8, um.pa.m) }, (_, i) => (
              <i key={i} className={i < um.pa!.v ? 'on' : ''} />
            ))}
          </span>
        )}
      </span>
      {um.maz.length > 0 && (
        <span className="males">
          {um.maz.map((nome) => {
            const mazela = MAZELAS.find(({ n }) => n === nome);
            return mazela ? (
              <img
                key={nome}
                src={figura(`maz_${mazela.k}`)}
                alt={nome}
                title={`${nome}: ${mazela.x}`}
              />
            ) : (
              <span key={nome}>{nome}</span>
            );
          })}
        </span>
      )}
    </span>
  );
}

export function Palco({
  cena,
  sel,
  aoEscolher,
  mira,
  aoMirar,
  vale,
  podeMover,
  aoMover,
  aoPor,
  topo,
  children,
}: {
  cena: CenaNoPalco;
  /** Quem está escolhido. */
  sel: string;
  aoEscolher: (id: string) => void;
  mira?: Mira | null;
  /** `perto`: o alcance chega. */
  aoMirar?: (um: Figurante, perto: boolean) => void;
  /** Quem pode ser alvo. Sem ela, todos. */
  vale?: (um: Figurante) => boolean;
  podeMover?: (um: Figurante) => boolean;
  aoMover?: (id: string, lugar: number, lado: Lado) => void;
  /** Põe alguém num lugar vazio. */
  aoPor?: ((lugar: number, lado: Lado) => void) | undefined;
  topo?: ReactNode;
  /** O painel de quem está escolhido. */
  children?: ReactNode;
}) {
  const [cheio, setCheio] = useState(false);
  const [levado, setLevado] = useState('');
  const { quem, lance } = cena;
  // O golpe que já estava ali quando o palco abriu não se repete.
  const [visto] = useState(lance?.n ?? 0);
  const novo = lance && lance.n !== visto ? lance : undefined;
  const bate = quem.find(({ id }) => id === novo?.de);
  const leva = quem.find(({ id }) => id === novo?.para);
  const duelo = !!bate && !!leva && bate !== leva && bate.lugar * leva.lugar > 0;
  useEffect(() => {
    if (!cheio) return;
    const antes = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = antes;
    };
  }, [cheio]);
  const atacante = mira && quem.find(({ id }) => id === mira.de);
  const alcance = mira ? alcanceDe(mira.al) : 0;
  const noLugar = quem.filter(({ lugar }) => lugar > 0);
  const naReserva = quem.filter(({ lugar }) => !lugar);
  const fundo = cenario(cena.fundo);
  const escolhe = (um: Figurante) => {
    if (!atacante || !aoMirar || um.id === atacante.id) return aoEscolher(um.id);
    aoMirar(um, !!um.lugar && !!atacante.lugar && distancia(atacante, um) <= alcance);
  };
  const solta = (lugar: number, lado: Lado) => ({
    onDragOver: (evento: DragEvent) => {
      if (levado) evento.preventDefault();
    },
    onDrop: (evento: DragEvent) => {
      evento.preventDefault();
      if (levado) aoMover?.(levado, lugar, lado);
      setLevado('');
    },
  });
  const pega = (um: Figurante) => {
    const pode = !!aoMover && (podeMover?.(um) ?? true);
    return {
      draggable: pode,
      onDragStart: (evento: DragEvent) => {
        evento.dataTransfer.setData('text/plain', um.n);
        evento.dataTransfer.effectAllowed = 'move';
        setLevado(um.id);
      },
      onDragEnd: () => setLevado(''),
    };
  };
  return (
    <section
      className={`palco${cheio ? ' cheio' : ''}${mira ? ' mirando' : ''}${levado ? ' levando' : ''}`}
      aria-label="Palco"
      onKeyDown={(evento) => {
        if (evento.key !== 'Escape' || !cheio) return;
        evento.stopPropagation();
        setCheio(false);
      }}
    >
      <header className="alto">
        <span className="rodada" title="Rodada">
          {cena.rod || '–'}
        </span>
        <span className="ordem" role="list" aria-label="Ordem dos turnos">
          {quem.map((um) => (
            <button
              key={um.id}
              role="listitem"
              className={`vezde l${um.lado}${um.id === cena.vez ? ' vez' : ''}${um.caiu ? ' caiu' : ''}`}
              title={um.n}
              aria-label={um.id === cena.vez ? `Vez de ${um.n}` : um.n}
              style={{ '--gc': um.cor } as CSSProperties}
              onClick={() => aoEscolher(um.id)}
            >
              {um.foto ? <img src={um.foto} alt="" /> : <Miniatura ic={um.ic} />}
            </button>
          ))}
        </span>
        <span className="linha">
          {topo}
          <button className="tbtn" aria-pressed={cheio} onClick={() => setCheio(!cheio)}>
            {cheio ? 'Sair da tela cheia' : 'Tela cheia'}
          </button>
        </span>
      </header>
      <div className="vao">
        <div className="chao">
          {fundo && (
            <img
              className={`cenario${cena.fundo === 'masmorra' ? ' claro' : ''}`}
              src={fundo}
              alt=""
            />
          )}
          {([0, 1] as const).flatMap((lado) =>
            Array.from({ length: LUGARES }, (_, i) => {
              const lugar = i + 1;
              if (aoPor && !mira && !noLugar.some((um) => um.lado === lado && um.lugar === lugar)) {
                return (
                  <button
                    key={`${lado}${lugar}`}
                    className={`marca vaga l${lado} p${lugar}`}
                    aria-label={`Pôr alguém no lugar ${lugar} ${lado ? 'do outro lado' : 'do nosso lado'}`}
                    onClick={() => aoPor(lugar, lado)}
                    {...solta(lugar, lado)}
                  >
                    <b>+</b>
                    {lugar}
                  </button>
                );
              }
              return (
                <span
                  key={`${lado}${lugar}`}
                  className={`marca l${lado} p${lugar}`}
                  aria-hidden="true"
                  {...solta(lugar, lado)}
                >
                  {lugar}
                </span>
              );
            }),
          )}
          {noLugar.map((um) => {
            const perto =
              !!atacante &&
              um.id !== atacante.id &&
              !!atacante.lugar &&
              distancia(atacante, um) <= alcance &&
              (vale?.(um) ?? true);
            return (
              <button
                key={um.id}
                className={[
                  'figurante',
                  `l${um.lado} p${um.lugar}`,
                  um.id === sel && 'sel',
                  um.id === cena.vez && 'vez',
                  um.caiu && 'caiu',
                  atacante && um.id !== atacante.id && (perto ? 'alvo' : 'longe'),
                  !duelo && novo?.de === um.id && novo.t !== 'cura' && `ataca${novo.n % 2}`,
                  novo?.para === um.id && novo.t === 'dano' && `treme${novo.n % 2}`,
                ]
                  .filter(Boolean)
                  .join(' ')}
                style={{ '--gc': um.cor } as CSSProperties}
                aria-label={`${um.n}, lugar ${um.lugar}${um.caiu ? ', caiu' : ''}`}
                aria-pressed={um.id === sel}
                onClick={() => escolhe(um)}
                {...pega(um)}
                {...solta(um.lugar, um.lado)}
              >
                <span className={`imagem${olhaParaTras(um) ? ' vira' : ''}`}>
                  <Imagem um={um} />
                </span>
                {novo?.para === um.id && !duelo && (
                  <span key={novo.n} className={`sobe ${novo.t}`}>
                    {novo.x}
                  </span>
                )}
                <Placa um={um} />
              </button>
            );
          })}
          {novo && duelo && <Duelo key={novo.n} de={bate} para={leva} lance={novo} />}
          {!noLugar.length && <p className="ninguem">Ninguém no palco.</p>}
        </div>
      </div>
      {naReserva.length > 0 && (
        <div className="linha reserva">
          <span className="fraco">Na reserva:</span>
          {naReserva.map((um) => (
            <button
              key={um.id}
              className={`espb largo${um.id === sel ? ' on' : ''}`}
              onClick={() => aoEscolher(um.id)}
              {...pega(um)}
            >
              {um.n}
            </button>
          ))}
        </div>
      )}
      {mira && (
        <p className="miraDe" role="status">
          <b>{mira.n}</b>: toque no alvo. Alcance {mira.al || 'livre'}.
        </p>
      )}
      <div className="painel">{children}</div>
    </section>
  );
}

const Miniatura = ({ ic }: { ic: string }) => {
  const papel = PAPEIS.find(({ k }) => k === ic);
  return papel ? <Desenho n={papel.img} /> : <Figura n={ICONES[ic] ? ic : 'pessoa'} s={26} />;
};

/** Um lugar para trás ou para a frente. */
export const Passos = ({
  um,
  cena,
  move,
  trava,
}: {
  um: Figurante;
  cena: CenaNoPalco;
  move: (lugar: number) => void;
  trava?: string | undefined;
}) => {
  // No combate a fila não tem buraco: o último não tem para onde recuar.
  const ultimo = cena.rod
    ? Math.max(...cena.quem.filter(({ lado }) => lado === um.lado).map(({ lugar }) => lugar))
    : LUGARES;
  return (
    <>
      <button
        className="espb largo"
        disabled={!um.lugar || um.lugar >= ultimo || !!trava}
        title={trava}
        onClick={() => move(um.lugar + 1)}
      >
        {um.lado ? 'Recuar ▶' : '◀ Recuar'}
      </button>
      <button
        className="espb largo"
        disabled={um.lugar === 1 || !!trava}
        title={trava}
        onClick={() => move(um.lugar ? um.lugar - 1 : LUGARES)}
      >
        {!um.lugar ? 'Entrar' : um.lado ? '◀ Avançar' : 'Avançar ▶'}
      </button>
    </>
  );
};
