import { GERAIS, PAPEIS } from './papeis';
import { ACOES } from './textos';
import { Area, Campo, Cartao, Dobra, Numero, Texto, useFicha } from './ui';

const TODAS = new Map<string, string>([...PAPEIS.flatMap(({ un }) => un), ...GERAIS]);

/** Os Pontos de Ação: as bolinhas gastam e devolvem. */
export function PontosDeAcao() {
  const { s, up } = useFicha();
  const { c, m } = s.pa;
  const muda = (atual: number, maximo = m) =>
    up('pa', (antes) => ({
      ...antes,
      pa: { c: Math.max(0, Math.min(maximo, atual)), m: maximo },
    }));
  return (
    <div>
      <span className="nome">Pontos de Ação</span>
      <div className="pacnt" role="group" aria-label="Pontos de Ação">
        <button aria-label="Gastar 1 PA" disabled={!c} onClick={() => muda(c - 1)}>
          −
        </button>
        <span className="vv2">
          <span>{c}</span>/
          <Numero aria-label="Máximo de PA" v={m} max={20} on={(maximo) => muda(c, maximo)} />
        </span>
        <button aria-label="Recuperar 1 PA" disabled={c >= m} onClick={() => muda(c + 1)}>
          +
        </button>
      </div>
      <div className="papips">
        {Array.from({ length: m }, (_, i) => (
          <button
            key={i}
            className={`pip${i < c ? ' on' : ''}`}
            aria-label={`Ficar com ${i + 1 === c ? i : i + 1} PA`}
            onClick={() => muda(i + 1 === c ? i : i + 1)}
          />
        ))}
        {c < m && (
          <button className="espb" title="Começo do turno: todos os PA" onClick={() => muda(m)}>
            ↻
          </button>
        )}
      </div>
    </div>
  );
}

export function AcoesEHabilidades() {
  const { s, c, up } = useFicha();
  const mudaHab = (i: number, parte: Partial<{ n: string; e: string }>) =>
    up(`campo hab ${i}`, (antes) => ({
      ...antes,
      habil: antes.habil.map((cada, j) => (j === i ? { ...cada, ...parte } : cada)),
    }));
  return (
    <Cartao t="Ações & Habilidades">
      <div className="z grid g2" style={{ gap: 8 }}>
        <PontosDeAcao />
        <Campo l="Evoluções">
          <Texto
            v={s.evolucoes}
            on={(evolucoes) => up('campo evol', (antes) => ({ ...antes, evolucoes }))}
          />
        </Campo>
      </div>
      <Dobra t="Ações de Cena (custo em PA)" className="z solta">
        <div className="acrow fraco">
          5 PA por turno (recupera no início). Não acumula mais que 5; nada 2× no mesmo turno. Só
          gastam PA em Combate/Tensão.
        </div>
        {ACOES.map(([nome, texto]) => (
          <div key={nome} className="acrow">
            <b>{nome}</b> — {texto}
          </div>
        ))}
      </Dobra>
      <div className="sub z">Habilidade Inicial (do Papel)</div>
      <div className="z i-habinicial">
        <b>{c.papel.ini[0]}</b>
        <div>{c.papel.ini[1]}</div>
      </div>
      <div className="sub z">Habilidades Únicas do Papel</div>
      <div className="z">
        {c.papel.un.map(([nome, texto]) => (
          <div key={nome} className={`phsel${s.habsel[nome] ? ' on' : ''}`}>
            <button
              className="phhead"
              role="checkbox"
              aria-checked={!!s.habsel[nome]}
              onClick={() =>
                up('hab', (antes) => ({
                  ...antes,
                  habsel: { ...antes.habsel, [nome]: !antes.habsel[nome] },
                }))
              }
            >
              <span className="ck">✓</span>
              <span className="nm">{nome}</span>
            </button>
            <div className="phdesc">{texto}</div>
          </div>
        ))}
      </div>
      <div className="sub z">Outras adquiridas</div>
      <div className="z">
        {s.habil.map((hab, i) => (
          <div key={i} className="habcard">
            <div className="habtop">
              <Texto
                className="habn"
                placeholder="nome"
                aria-label="Nome da habilidade"
                v={hab.n}
                on={(n) => mudaHab(i, { n })}
              />
              <button
                className="x"
                aria-label={`Tirar ${hab.n || 'habilidade'}`}
                onClick={() =>
                  up('hab', (antes) => ({
                    ...antes,
                    habil: antes.habil.filter((_, j) => j !== i),
                  }))
                }
              >
                ✕
              </button>
            </div>
            <Area
              className="habe"
              placeholder="efeito"
              aria-label="Efeito da habilidade"
              v={hab.e}
              on={(e) => mudaHab(i, { e })}
            />
          </div>
        ))}
      </div>
      <select
        className="z"
        style={{ marginTop: 4 }}
        aria-label="Adicionar habilidade"
        value=""
        onChange={(evento) => {
          const { value } = evento.target;
          const nova = value === '-' ? { n: '', e: '' } : { n: value, e: TODAS.get(value) ?? '' };
          up('hab', (antes) => ({ ...antes, habil: [...antes.habil, nova] }));
        }}
      >
        <option value="">+ adicionar habilidade…</option>
        {PAPEIS.map(({ k, n, un }) => (
          <optgroup key={k} label={n}>
            {un.map(([nome]) => (
              <option key={nome}>{nome}</option>
            ))}
          </optgroup>
        ))}
        <optgroup label="Gerais (qualquer Papel)">
          {GERAIS.map(([nome]) => (
            <option key={nome}>{nome}</option>
          ))}
        </optgroup>
        <optgroup label="·">
          <option value="-">✎ digitar à mão</option>
        </optgroup>
      </select>
    </Cartao>
  );
}

export const UsosDeCoragem = () => (
  <Cartao t="Usos de Coragem">
    <div className="z">
      <div className="opt">
        <b>Aumentar Extremo</b> — após um Sucesso Extremo em Teste Composto, gaste 1 Coragem e
        receba +2 sucessos. <span className="fraco">(1 por Sucesso Extremo)</span>
      </div>
      <div className="opt">
        <b>Comprar Sucessos</b> — após uma Falha, antes da consequência, gaste Coragem igual ao
        nível da falha e vire Sucesso Regular.{' '}
        <span className="fraco">(1 Falha Regular · 2 Falha Extrema)</span>
      </div>
      <div className="opt">
        <b>Recuperar Estresse</b> — por Coragem gasta, recupere PE igual ao seu Fôlego, distribuído
        nas regiões. <span className="fraco">(1 por uso · só no seu turno, sem custo de PA)</span>
      </div>
    </div>
  </Cartao>
);
