import {
  comLimite,
  comPe,
  comProtese,
  divideLimite,
  itemNovo,
  MEMBROS,
  NOME_DA_REGIAO,
  perdeu,
  REGIOES,
  semProtese,
} from './regras';
import { figuraDoItem } from './imagens';
import type { Membro, Regiao } from './tipos';
import { Cartao, Desenho, Janela, Numero, useFicha, usePalco } from './ui';

const SEM_MEMBRO: Record<Membro, string> = {
  bdir: 'corpo_bdir_s2',
  besq: 'corpo_besq_s2',
  pdir: 'corpo_pdir_s1',
  pesq: 'corpo_pesq_s1',
};
const LUGAR: Record<Membro, { top?: number; bottom?: number; left?: number; right?: number }> = {
  bdir: { top: 40, left: 0 },
  besq: { top: 40, right: 0 },
  pdir: { bottom: 22, left: 0 },
  pesq: { bottom: 22, right: 0 },
};
const FORA_DE_ACAO = [
  '1ª vez: No Chão + Sem Reação; ao se recuperar, recupera ½ do limite máximo. Role um Fardo.',
  '2ª vez: No Chão + Sem Reação; ao se recuperar, recupera Fôlego +1. Role um Fardo.',
  '3ª vez: morte.',
];

export function Corpo() {
  const { s, c, up } = useFicha();
  const { open } = usePalco();
  return (
    <Cartao t="Estresse">
      <div className="z foa">
        <span>Fora de Ação</span>
        <span className="bx">
          {FORA_DE_ACAO.map((texto, i) => (
            <button
              key={i}
              title={texto}
              aria-label={`Fora de Ação, ${texto}`}
              aria-pressed={i < s.foa}
              onClick={() =>
                up('foa', (antes) => ({ ...antes, foa: antes.foa === i + 1 ? i : i + 1 }))
              }
            >
              <Desenho n={`foa${i + 1}`} className={i < s.foa ? 'on' : ''} />
            </button>
          ))}
        </span>
      </div>
      <div className="z limite">
        <div
          className={`total${c.pe * 4 >= c.limite * 3 ? ' perto' : ''}`}
          role="meter"
          aria-label="Estresse total"
          aria-valuenow={c.pe}
          aria-valuemin={0}
          aria-valuemax={c.limite}
        >
          <i style={{ width: `${Math.min(100, (c.pe / Math.max(1, c.limite)) * 100)}%` }} />
          <span>
            <b>{c.pe}</b> de <b className="i-limite">{c.limite}</b>
          </span>
        </div>
        <div className="linha">
          <span className="cresce">
            Limite {c.limite}: {c.papel.lim} de {c.papel.n} + {c.limite - c.papel.lim}
          </span>
          {c.distribuido !== c.limite && (
            <>
              <span className="warn">
                {c.distribuido < c.limite
                  ? `Faltam ${c.limite - c.distribuido} nas regiões`
                  : `Passou ${c.distribuido - c.limite} nas regiões`}
              </span>
              <button className="espb largo" onClick={() => up('limite', divideLimite)}>
                Dividir
              </button>
            </>
          )}
        </div>
      </div>
      <div className="stage">
        <svg className="ring" viewBox="0 0 400 420" aria-hidden="true" fill="none">
          <rect x="36" y="30" width="328" height="360" strokeWidth="2" />
          <circle cx="200" cy="210" r="188" strokeWidth="2" />
          <g strokeWidth="1.5">
            <path d="M36 30h20M36 30v20 M364 30h-20M364 30v20 M36 390h20M36 390v-20 M364 390h-20M364 390v-20" />
          </g>
        </svg>
        <div className="bodywrap">
          <Desenho n="corpo_torso" className="lay" />
          {MEMBROS.map((k) => {
            const sem = perdeu(s, k);
            const nome = sem ? SEM_MEMBRO[k] : s.pros[k] ? `pros3_${k}` : `corpo_${k}`;
            return <Desenho key={nome} n={nome} className={`lay${s.pros[k] ? ' protese' : ''}`} />;
          })}
        </div>
        <div className="vig" />
        {REGIOES.map(([k, nome, curto]) => (
          <RegiaoDoCorpo key={k} k={k} nome={nome} curto={curto} abre={open} />
        ))}
      </div>
      <div className="hint z">
        Clique no membro pra perdê-lo (Guilhotina). No lugar dele dá para pôr uma prótese, no ⚙.
      </div>
    </Cartao>
  );
}

function RegiaoDoCorpo({
  k,
  nome,
  curto,
  abre,
}: {
  k: Regiao;
  nome: string;
  curto: string;
  abre: (tela: React.ReactNode) => void;
}) {
  const { s, up } = useFicha();
  const { c, m } = s.estresse[k];
  const sem = perdeu(s, k);
  const protese = k !== 'torso' && !!s.pros[k];
  return (
    <div
      className={`rg${k === 'torso' ? ' core' : ''}${sem ? ' s2' : ''}${protese ? ' prosed' : ''}${m > 0 && c >= m ? ' cheia' : ''}`}
      data-k={k}
      style={k === 'torso' ? undefined : LUGAR[k]}
      role="group"
      aria-label={nome}
    >
      <div className="rgh">
        {k === 'torso' ? (
          <>
            <Desenho n="it_torso" className="ricon" />
            {curto}
          </>
        ) : (
          <>
            <button
              className={`limbtog${sem ? ' gone' : ''}`}
              aria-label={sem ? `Devolver: ${nome}` : `Perder: ${nome}`}
              aria-pressed={sem}
              onClick={() =>
                up('membro', (antes) => ({
                  ...antes,
                  estresse: {
                    ...antes.estresse,
                    [k]: { ...antes.estresse[k], stage: perdeu(antes, k) ? 0 : 1 },
                  },
                }))
              }
            >
              <Desenho n={protese ? `it_pros_${k}` : `it_${k}`} />
              <i />
            </button>
            <span className="rnm">{curto}</span>
            {(sem || protese) && (
              <button
                className={`prosbtn${protese ? ' on' : ''}`}
                title="Prótese"
                aria-label={`Prótese: ${nome}`}
                onClick={() => abre(<Protese k={k} />)}
              >
                ⚙
              </button>
            )}
          </>
        )}
      </div>
      <div className="cnt">
        <button
          aria-label={`${nome}: menos 1 de Estresse`}
          disabled={!c}
          onClick={() => up('pe', (antes) => comPe(antes, k, -1))}
        >
          −
        </button>
        <span className="vv">
          <span className="cur">{c}</span>/
          <Numero
            className="mx"
            aria-label={`${nome}: limite`}
            v={m}
            on={(valor) => up(`campo limite ${k}`, (antes) => comLimite(antes, k, valor))}
          />
        </span>
        <button
          aria-label={`${nome}: mais 1 de Estresse`}
          disabled={c >= m}
          onClick={() => up('pe', (antes) => comPe(antes, k, 1))}
        >
          +
        </button>
      </div>
    </div>
  );
}

function Protese({ k }: { k: Membro }) {
  const { s, up } = useFicha();
  const { close } = usePalco();
  const posta = s.pros[k];
  const opcoes = s.inv.filter((item) => item.pros && item.n !== posta);
  const instala = (nome: string, nova = false) => {
    up('protese', (antes) => {
      const ficha = comProtese(antes, k, nome);
      return nova
        ? {
            ...ficha,
            inv: [
              ...ficha.inv,
              itemNovo({
                n: nome,
                t: 3,
                ef: 'Estr 5 · Ocupa o lugar de uma Região; pode ser arriscada normalmente.',
                img: 'eq_protese',
                dm: 5,
                dc: 5,
                pros: true,
              }),
            ],
          }
        : ficha;
    });
    close();
  };
  return (
    <Janela t={`Prótese — ${NOME_DA_REGIAO[k]}`}>
      {posta && (
        <>
          <div className="prosinst">
            ⚙ Instalada: <b>{posta}</b>
          </div>
          <button
            className="mbig"
            onClick={() => {
              up('protese', (antes) => semProtese(antes, k));
              close();
            }}
          >
            ✕ Remover prótese
          </button>
        </>
      )}
      <button className="mbig" onClick={() => instala('Prótese', true)}>
        ⚙ Instalar prótese nova aqui
      </button>
      {opcoes.length > 0 && (
        <>
          <div className="fmhint">Ou instalar uma do inventário:</div>
          {opcoes.map((item, i) => (
            <button key={i} className="fload" onClick={() => instala(item.n || 'Prótese')}>
              {item.img ? <img src={figuraDoItem(item.img)} alt="" /> : '⚙ '}
              {item.n || 'prótese'}
            </button>
          ))}
        </>
      )}
      <div className="prosrules">
        • Suporta no máx. <b>5</b> de Estresse.
        <br />• Não cura com descanso/cura normal — só Kit de Ferramentas ou habilidade (ex.:
        “Ajudar os Necessitados”).
        <br />• Falhas Extremas em ataque acima de metade da Carne a destroem; a região não pode ser
        arriscada até ser trocada.
      </div>
    </Janela>
  );
}
