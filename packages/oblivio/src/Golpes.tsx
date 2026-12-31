/* O que quem está escolhido no palco pode fazer: atacar, e o que o alvo sofre. */
import { useState } from 'react';
import { escolheArquivo, leCorpo, leToken, porque } from './arquivos';
import { regioesQueRestam } from './ameacas';
import { custoEmPa, escudoEmGuarda, salvaguarda } from './automacao';
import { temDado, ZONAS } from './dados';
import { Casas, type Mira } from './Palco';
import {
  alcanceDoItem,
  armasNaMao,
  danoDoItem,
  PA_DO_ATAQUE,
  partesDe,
  somaDoDano,
  travaDaArma,
} from './regras';
import { arteDe } from './imagens';
import { useRolagem } from './Rolagem';
import { MAZELAS } from './textos';
import type { AcaoDaAmeaca, Ameaca, Destino, Ficha, Parte, Zona } from './tipos';
import { Janela, Numero, usePalco } from './ui';
import { OpcoesDeDestino } from './Vida';
import { useArriscar } from './ZonaDeAcerto';

/** Quanto custa andar. */
export const PA_DE_MOVER = 2;
export const faltaPa = (tem: number, custa: number) =>
  tem < custa ? `Precisa de ${custa} PA.` : undefined;

/** O golpe armado, esperando o alvo. */
export interface Golpe extends Mira {
  /** Os dados do dano. */
  d: string;
  /** Com o que a Persona arrisca. */
  risco?: { regioes: Parte[]; esp: boolean };
  /** O lugar da arma na mochila, para contar a munição. */
  item?: number;
  acao?: AcaoDaAmeaca;
  /** Quantos dados a Ameaça rola: as regiões que ainda tem. */
  dados?: number;
}

/** As armas de uma Persona: escolhe as regiões, depois a arma, depois o alvo. */
export function ArmasDaPersona({
  id,
  f: ficha,
  golpe,
  arma,
}: {
  id: string;
  f: Ficha;
  golpe: Golpe | null;
  arma: (golpe: Golpe | null) => void;
}) {
  // No palco é sempre combate.
  const f = { ...ficha, tensao: true };
  const { arriscadas, esp, botoes } = useArriscar(f);
  const custo = custoEmPa(f, PA_DO_ATAQUE);
  const semPa = faltaPa(f.pa.c, custo);
  const armas = [
    { n: 'Sem arma', d: String(somaDoDano(f)), al: '1', trava: '' },
    ...armasNaMao(f).map(({ item, i }) => ({
      item: i,
      trava: travaDaArma(item, arriscadas.length),
      n: item.n,
      d: `${danoDoItem(item)}+${somaDoDano(f, item)}`,
      al: alcanceDoItem(item),
    })),
  ];
  return (
    <div>
      <div className="sub">Atacar com ({custo} PA)</div>
      <div className="linha">
        {armas.map(({ trava, ...cada }, i) => {
          const armada = golpe?.de === id && golpe.n === cada.n;
          return (
            <button
              key={i}
              className={`golpe${armada ? ' on' : ''}`}
              aria-pressed={armada}
              disabled={!arriscadas.length || !!semPa || !!trava}
              title={semPa ?? (trava || undefined)}
              onClick={() =>
                arma(armada ? null : { de: id, ...cada, risco: { regioes: arriscadas, esp } })
              }
            >
              <b>{cada.n}</b>
              <span>
                {trava || (
                  <>
                    {cada.d} PE <Casas al={cada.al} />
                  </>
                )}
              </span>
            </button>
          );
        })}
      </div>
      {semPa && <p className="fraco miudo">{semPa} Eles voltam no começo do turno.</p>}
      <div className="linha arrisca">
        <span className="fraco">Arrisca {arriscadas.length}d20:</span>
        {botoes}
      </div>
    </div>
  );
}

export function AcoesDaAmeaca({
  id,
  b,
  pe,
  golpe,
  arma,
}: {
  id: string;
  b: Ameaca;
  /** O que ela já sofreu. */
  pe: number;
  golpe: Golpe | null;
  arma: (golpe: Golpe | null) => void;
}) {
  const dados = regioesQueRestam(b, pe);
  return (
    <div>
      <div className="sub">
        O que ela faz · ataca com {dados} {dados === 1 ? 'região' : 'regiões'}
      </div>
      <div className="linha">
        {b.ac.map((acao, i) => {
          if (acao.t === 'Passiva') {
            return (
              <span key={i} className="golpe passiva">
                <b>{acao.n}</b>
                <span>{acao.x}</span>
              </span>
            );
          }
          const armada = golpe?.de === id && golpe.acao === acao;
          return (
            <button
              key={i}
              className={`golpe${armada ? ' on' : ''}`}
              aria-pressed={armada}
              title={acao.x}
              onClick={() =>
                arma(armada ? null : { de: id, n: acao.n, d: acao.d, al: acao.al, acao, dados })
              }
            >
              <b>{acao.n}</b>
              <span>
                {[acao.t === 'Reação' && 'Reação', acao.d && `${acao.d} PE`]
                  .filter(Boolean)
                  .join(' · ')}{' '}
                {acao.al && <Casas al={acao.al} />}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

/** O que o alvo sofre, e em que região. */
export interface Sofrido {
  pe: number;
  /** Ou quem joga escolhe, na ficha dele. */
  regiao: Destino | 'escolhe';
  mazelas: string[];
  /** Quanto de Proteção perde. */
  prot: number;
  /** Quantos lugares vai para trás, ou para a frente se for negativo. */
  empurra?: number;
}

/** O golpe caiu em alguém: rola, escolhe a região e aplica. */
export function Recebe({
  golpe,
  nome,
  f,
  prot = 0,
  comeca = 0,
  escolhe = false,
  aplica,
  desiste,
}: {
  golpe: Golpe;
  nome: string;
  /** A ficha do alvo, se ele tiver. */
  f: Ficha | undefined;
  /** A Proteção que o alvo tem agora. */
  prot?: number;
  /** O PE que já foi rolado. */
  comeca?: number;
  /** O alvo é de quem está online: ele pode escolher onde recebe. */
  escolhe?: boolean;
  aplica: (sofrido: Sofrido) => void;
  desiste: () => void;
}) {
  const { ataca, solta } = useRolagem();
  /** A Guardiã segura parte do ataque. */
  const segura = f ? salvaguarda(f) : 0;
  const fere = () => setPe(Math.max(0, solta(`${golpe.n} em ${nome}`, golpe.d) - segura));
  const [tira, setTira] = useState<number | null>(null);
  const [zona, setZona] = useState<Zona>(f?.maz.nochao || f?.maz.juramorte ? 'reduzida' : 'normal');
  const [pe, setPe] = useState(Math.max(0, comeca - (comeca ? segura : 0)));
  const partes = f ? partesDe(f) : [];
  const escudo = f ? escudoEmGuarda(f) : -1;
  const guarda: Destino | undefined = escudo >= 0 ? `item:${escudo}` : undefined;
  const [regiao, setRegiao] = useState<Destino | 'escolhe'>(
    () =>
      (escolhe ? 'escolhe' : guarda) ??
      partes[Math.floor(Math.random() * partes.length)]?.k ??
      'torso',
  );
  const [mazelas, setMazelas] = useState<string[]>([]);
  const [empurra, setEmpurra] = useState(0);
  const { acao } = golpe;
  const citadas = MAZELAS.filter(({ n }) => acao?.x.includes(n));
  return (
    <div className="recebe" role="group" aria-label={`${golpe.n} em ${nome}`}>
      <b className="tit">
        {golpe.n} em {nome}
      </b>
      {acao?.te && (
        <p className="texto">
          {nome} testa <b>{acao.te}</b>.
        </p>
      )}
      {acao?.x && <p className="texto fraco">{acao.x}</p>}
      {acao?.t === 'Ação' && !!golpe.dados && temDado(golpe.d) && (
        <div className="linha">
          <select
            className="curto"
            aria-label="Dificuldade do ataque"
            value={zona}
            onChange={(evento) => setZona(evento.target.value as Zona)}
          >
            {ZONAS.map(([chave, rotulo]) => (
              <option key={chave} value={chave}>
                {rotulo}
              </option>
            ))}
          </select>
          <button
            className="tbtn forte"
            disabled={!prot || tira !== null}
            onClick={() => {
              const quanto = ataca(golpe.n, golpe.dados ?? 1, zona);
              setTira(quanto);
              if (quanto >= prot) fere();
            }}
          >
            Teste de Combate ({golpe.dados}d20)
          </button>
          <span>
            {!prot
              ? 'Sem Proteção: o dano entra direto.'
              : tira === null
                ? `Proteção ${prot}`
                : `Proteção ${prot} → ${Math.max(0, prot - tira)}`}
          </span>
        </div>
      )}
      <div className="linha">
        {temDado(golpe.d) && (
          <button className="tbtn forte" onClick={fere}>
            Rolar {golpe.d}
          </button>
        )}
        <Numero className="curtinho" aria-label="Quanto PE" v={pe} max={999} on={setPe} />
        <span>PE{segura > 0 && ` (a Companhia segurou ${segura})`}</span>
        {f && (
          <select
            className="curto"
            aria-label="Onde acerta"
            value={regiao}
            onChange={(evento) => setRegiao(evento.target.value as Destino | 'escolhe')}
          >
            {escolhe && <option value="escolhe">quem joga escolhe</option>}
            <OpcoesDeDestino s={f} />
          </select>
        )}
        {citadas.map(({ k, n }) => {
          const vai = mazelas.includes(k);
          return (
            <button
              key={k}
              className={`espb largo${vai ? ' on' : ''}`}
              aria-pressed={vai}
              onClick={() =>
                setMazelas(vai ? mazelas.filter((cada) => cada !== k) : [...mazelas, k])
              }
            >
              + {n}
            </button>
          );
        })}
        <select
          className="curto"
          aria-label="Empurrar ou puxar"
          value={empurra}
          onChange={(evento) => setEmpurra(Number(evento.target.value))}
        >
          <option value={0}>fica no lugar</option>
          {[1, 2, 3].map((n) => (
            <option key={n} value={n}>
              empurra {n}
            </option>
          ))}
          {[1, 2, 3].map((n) => (
            <option key={-n} value={-n}>
              puxa {n}
            </option>
          ))}
        </select>
      </div>
      <div className="linha">
        <button
          className="tbtn forte"
          disabled={!pe && !mazelas.length && !tira && !empurra}
          onClick={() => aplica({ pe, regiao, mazelas, prot: tira ?? 0, empurra })}
        >
          {tira && !pe && !mazelas.length ? 'Tirar Proteção' : 'Causar'}
        </button>
        <button className="tbtn" onClick={() => aplica({ pe: 0, regiao, mazelas: [], prot: 0 })}>
          Não acertou
        </button>
        <button className="tbtn" onClick={desiste}>
          Cancelar
        </button>
      </div>
    </div>
  );
}

/** A imagem de alguém no palco: a do Papel, uma de corpo inteiro ou um token redondo. */
export function ImagemDoPalco(da: DaImagem) {
  const { open, close } = usePalco();
  const [aberta, setAberta] = useState(false);
  return (
    <>
      <button
        className={`espb largo${aberta ? ' on' : ''}`}
        onClick={() =>
          da.dentro
            ? setAberta(!aberta)
            : open(
                <Janela t="Imagem no palco">
                  <EscolheImagem {...da} fim={close} />
                </Janela>,
              )
        }
      >
        Imagem ou token
      </button>
      {aberta && <EscolheImagem {...da} fim={() => setAberta(false)} />}
    </>
  );
}

interface DaImagem {
  /** Já está numa janela: abre ali mesmo. */
  dentro?: boolean;
  /** A que está posta. */
  tem?: string | undefined;
  /** O retrato, que pode virar token. */
  retrato?: string | undefined;
  /** O nome da arte de quem não pôs imagem, se tiver. */
  arte?: string | undefined;
  /** A cor da borda do token. */
  cor?: string | undefined;
  on: (corpo: string | undefined) => void;
}

function EscolheImagem({
  tem,
  retrato,
  arte = '',
  cor = '#8d8577',
  on,
  fim,
}: DaImagem & { fim: () => void }) {
  const { toast } = usePalco();
  const poe = async (le: () => Promise<string | null>) => {
    try {
      const corpo = await le();
      if (!corpo) return;
      on(corpo);
      fim();
    } catch (erro) {
      toast(porque(erro));
    }
  };
  const doArquivo = (le: (foto: Blob) => Promise<string>) => () =>
    poe(async () => {
      const foto = await escolheArquivo('image/*');
      return foto && le(foto);
    });
  const pronta = arteDe(arte);
  const rosto = retrato || pronta;
  const mostra = tem || pronta || retrato;
  return (
    <div className="fichaDoItem">
      {mostra && <img className="previaDoPalco" src={mostra} alt="A imagem de agora" />}
      <div className="alvos cresce">
        <button className="alvo" onClick={doArquivo(leCorpo)}>
          <b>Pôr uma imagem</b>
          <span>De corpo inteiro. PNG sem fundo fica melhor.</span>
        </button>
        <button className="alvo" onClick={doArquivo((foto) => leToken(foto, cor))}>
          <b>Pôr um token</b>
          <span>Qualquer foto, cortada em círculo.</span>
        </button>
        {rosto && (
          <button className="alvo" onClick={() => poe(() => leToken(rosto, cor))}>
            <b>Virar token</b>
            <span>{retrato ? 'O retrato' : 'A arte pronta'}, em círculo.</span>
          </button>
        )}
        {tem && (
          <button
            className="alvo"
            onClick={() => {
              on(undefined);
              fim();
            }}
          >
            <b>{pronta ? 'Voltar à arte pronta' : 'Tirar'}</b>
            <span>{pronta ? 'A arte de quem não pôs imagem.' : 'Fica a silhueta, ou a foto.'}</span>
          </button>
        )}
      </div>
    </div>
  );
}
