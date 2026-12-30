/* O que quem está escolhido no palco pode fazer: atacar, e o que o alvo sofre. */
import { useState } from 'react';
import { escolheArquivo, leCorpo, porque } from './arquivos';
import { custoEmPa, escudoEmGuarda } from './automacao';
import { temDado } from './dados';
import type { Mira } from './Palco';
import {
  alcanceDoItem,
  armasNaMao,
  danoDoItem,
  PA_DO_ATAQUE,
  partesDe,
  somaDoDano,
  travaDaArma,
} from './regras';
import { useRolagem } from './Rolagem';
import { MAZELAS } from './textos';
import type { AcaoDaAmeaca, Ameaca, Destino, Ficha, Parte } from './tipos';
import { Numero, usePalco } from './ui';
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
      <div className="sub">Atacar ({custo} PA): arrisque regiões e escolha a arma</div>
      {botoes}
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
              <span>{trava || `${cada.d} PE · Alc. ${cada.al}`}</span>
            </button>
          );
        })}
      </div>
      {semPa && <p className="fraco miudo">{semPa} Eles voltam no começo do turno.</p>}
    </div>
  );
}

export function AcoesDaAmeaca({
  id,
  b,
  golpe,
  arma,
}: {
  id: string;
  b: Ameaca;
  golpe: Golpe | null;
  arma: (golpe: Golpe | null) => void;
}) {
  return (
    <div>
      <div className="sub">O que ela faz</div>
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
                arma(armada ? null : { de: id, n: acao.n, d: acao.d, al: acao.al, acao })
              }
            >
              <b>{acao.n}</b>
              <span>
                {[
                  acao.t === 'Reação' && 'Reação',
                  acao.d && `${acao.d} PE`,
                  acao.al && `Alc. ${acao.al}`,
                ]
                  .filter(Boolean)
                  .join(' · ')}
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
  regiao: Destino;
  mazelas: string[];
}

/** O golpe caiu em alguém: rola, escolhe a região e aplica. */
export function Recebe({
  golpe,
  nome,
  f,
  comeca = 0,
  aplica,
  desiste,
}: {
  golpe: Golpe;
  nome: string;
  /** A ficha do alvo, se ele tiver. */
  f: Ficha | undefined;
  /** O PE que já foi rolado. */
  comeca?: number;
  aplica: (sofrido: Sofrido) => void;
  desiste: () => void;
}) {
  const { solta } = useRolagem();
  const [pe, setPe] = useState(comeca);
  const partes = f ? partesDe(f) : [];
  const escudo = f ? escudoEmGuarda(f) : -1;
  const guarda: Destino | undefined = escudo >= 0 ? `item:${escudo}` : undefined;
  const [regiao, setRegiao] = useState<Destino>(
    () => guarda ?? partes[Math.floor(Math.random() * partes.length)]?.k ?? 'torso',
  );
  const [mazelas, setMazelas] = useState<string[]>([]);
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
      <div className="linha">
        {temDado(golpe.d) && (
          <button
            className="tbtn forte"
            onClick={() => setPe(solta(`${golpe.n} em ${nome}`, golpe.d))}
          >
            Rolar {golpe.d}
          </button>
        )}
        <Numero className="curtinho" aria-label="Quanto PE" v={pe} max={999} on={setPe} />
        <span>PE</span>
        {f && (
          <select
            className="curto"
            aria-label="Onde acerta"
            value={regiao}
            onChange={(evento) => setRegiao(evento.target.value as Destino)}
          >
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
      </div>
      <div className="linha">
        <button
          className="tbtn forte"
          disabled={!pe && !mazelas.length}
          onClick={() => aplica({ pe, regiao, mazelas })}
        >
          Causar
        </button>
        <button className="tbtn" onClick={() => aplica({ pe: 0, regiao, mazelas: [] })}>
          Não acertou
        </button>
        <button className="tbtn" onClick={desiste}>
          Cancelar
        </button>
      </div>
    </div>
  );
}

/** Põe, troca ou tira a imagem de corpo inteiro. */
export function ImagemDoPalco({
  tem,
  on,
}: {
  tem: boolean;
  on: (corpo: string | undefined) => void;
}) {
  const { toast } = usePalco();
  return (
    <>
      <button
        className="espb largo"
        title="Um PNG de corpo inteiro, sem fundo, fica melhor"
        onClick={async () => {
          const foto = await escolheArquivo('image/*');
          if (!foto) return;
          try {
            on(await leCorpo(foto));
          } catch (erro) {
            toast(porque(erro));
          }
        }}
      >
        {tem ? 'Trocar a imagem' : 'Imagem do palco'}
      </button>
      {tem && (
        <button className="espb largo" onClick={() => on(undefined)}>
          Tirar a imagem
        </button>
      )}
    </>
  );
}
