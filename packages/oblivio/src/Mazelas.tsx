import { useState } from 'react';
import { dado } from './dados';
import { FARDOS, MAZELAS } from './textos';
import { Area, Desenho, useFicha } from './ui';

const MENOS_REGIOES = [
  [
    'Adaptação (1PA)',
    'reduz a dificuldade de um Teste de Combate ou Conhecimento que use seu corpo (Coesão Narrativa).',
  ],
  [
    'Cálculo Defensivo (Passivo)',
    '+1 de Proteção máxima para cada região abaixo de 5 que você não possua.',
  ],
  [
    'Outra Vez (Passivo)',
    'pode arriscar a mesma região várias vezes em Testes de Combate (máx. 5 arriscadas no total).',
  ],
] as const;
const PROTESES = [
  [
    'Prótese (Equip. Durável)',
    'ocupa 3 espaços; Limite de Estresse 5. Só cura por Habilidades ou Kit de Ferramentas. Destruída após 3+ Falhas Extremas (o Kit reduz as falhas). Aceita 1 Modificação.',
  ],
  [
    'Amparo (Passivo)',
    'um Equipamento Durável vira região de corpo (não ocupa inventário); destruído ao atingir o limite de Estresse.',
  ],
] as const;

export function Mazelas() {
  const { s, up } = useFicha();
  const [sorteado, setSorteado] = useState(0);
  const marca = (onde: 'maz' | 'fardos', k: string) =>
    up(onde, (antes) => ({ ...antes, [onde]: { ...antes[onde], [k]: !antes[onde][k] } }));
  return (
    <>
      <div className="sub comBotao">
        Fardos (1d6, permanentes)
        <button className="espb largo" onClick={() => setSorteado(dado(6))}>
          Rolar 1d6
        </button>
      </div>
      {sorteado > 0 && (
        <div className="opt" role="status">
          Caiu <b>{sorteado}</b>: {FARDOS[sorteado - 1].n}.{' '}
          {!s.fardos[FARDOS[sorteado - 1].k] && (
            <button className="espb largo" onClick={() => marca('fardos', FARDOS[sorteado - 1].k)}>
              Marcar
            </button>
          )}
        </div>
      )}
      <div className="fardos">
        {FARDOS.map(({ k, n, x }, i) => (
          <details key={k} data-on={s.fardos[k] ? '' : undefined}>
            <summary>
              <button
                className="mk"
                role="checkbox"
                aria-checked={!!s.fardos[k]}
                aria-label={`Fardo: ${n}`}
                onClick={(evento) => {
                  evento.preventDefault();
                  marca('fardos', k);
                }}
              />
              <Desenho n={`far_${k}`} className="mzic" />
              <span className="nm">
                {i + 1} · {n}
              </span>
              <span className="ar">▾</span>
            </summary>
            <div className="body-t">{x}</div>
          </details>
        ))}
      </div>
      <div className="sub">Mazelas</div>
      {MAZELAS.map(({ k, n, x }) => (
        <div key={k} className={`mzrow${s.maz[k] ? ' on' : ''}`}>
          <button
            className="mzhead"
            role="checkbox"
            aria-checked={!!s.maz[k]}
            onClick={() => marca('maz', k)}
          >
            <Desenho n={`maz_${k}`} className="mzic" />
            <span className="ck" />
            <span className="nm">{n}</span>
          </button>
          <div className="mzdesc">{x}</div>
        </div>
      ))}
      <Area
        placeholder="outras mazelas..."
        aria-label="Outras mazelas"
        v={s.mazoutras}
        on={(mazoutras) => up('campo maz', (antes) => ({ ...antes, mazoutras }))}
      />
      <div className="sub">Menos Regiões (escolha 1 habilidade)</div>
      {MENOS_REGIOES.map(([nome, texto]) => (
        <div key={nome} className="opt">
          <b>{nome}</b> — {texto}
        </div>
      ))}
      <div className="sub">Próteses & Amparos</div>
      {PROTESES.map(([nome, texto]) => (
        <div key={nome} className="opt">
          <b>{nome}</b> — {texto}
        </div>
      ))}
      <Area
        placeholder="minha escolha..."
        aria-label="Minha escolha com menos regiões"
        v={s.menosreg}
        on={(menosreg) => up('campo menos', (antes) => ({ ...antes, menosreg }))}
      />
    </>
  );
}
