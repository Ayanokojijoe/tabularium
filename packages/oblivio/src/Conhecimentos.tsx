import { dificuldade } from './automacao';
import { useRolagem } from './Rolagem';
import { CONHECIMENTOS } from './textos';
import { Desenho, useFicha } from './ui';

/** Os testes que a Náusea atrapalha. */
const FISICOS = ['esforco', 'reflexos'];

export function Conhecimentos() {
  const ficha = useFicha();
  const { s, c, up } = ficha;
  const { testa } = useRolagem();
  const marcados = CONHECIMENTOS.filter(({ k }) => s.conh[k]).length;
  const bonus = (quanto: number) =>
    up('esp', (antes) => ({ ...antes, espbonus: Math.max(0, antes.espbonus + quanto) }));
  return (
    <>
      <div className="topo">
        Especializados:{' '}
        <span className={marcados > c.especialidades ? 'warn' : ''}>{marcados}</span>/
        <span className="badge">{c.especialidades}</span>{' '}
        <button className="espb" aria-label="Uma especialidade a menos" onClick={() => bonus(-1)}>
          −
        </button>
        <button
          className="espb"
          aria-label="Uma especialidade a mais"
          title="Quem Sabe ou Sabe-tudo"
          onClick={() => bonus(1)}
        >
          +
        </button>{' '}
        <span className="miudo">(3+½ Mente{s.espbonus ? ` +${s.espbonus}` : ''})</span>
      </div>
      {CONHECIMENTOS.map(({ k, n, cor, x }) => {
        const on = !!s.conh[k];
        const tipo = FISICOS.includes(k) ? 'fisico' : 'outro';
        const { por } = dificuldade(s, tipo);
        /** O Sabe-tudo num que já sabia. */
        const mais = s.habil.filter((hab) => hab.n === `Sabe-tudo: ${n} +1`).length;
        return (
          <div
            key={k}
            className={`con${on ? ' esp' : ''}`}
            style={on ? { borderColor: cor, background: `${cor}1f` } : undefined}
          >
            <div className="conhead">
              <Desenho n={`con_${k}`} className="cicon" />
              <button
                className="ck"
                role="checkbox"
                aria-checked={on}
                aria-label={`Especialista em ${n}`}
                style={on ? { background: cor, borderColor: cor, color: '#0a0a0a' } : undefined}
                onClick={() =>
                  up('conh', (antes) => ({
                    ...antes,
                    conh: { ...antes.conh, [k]: !antes.conh[k] },
                  }))
                }
              >
                ✓
              </button>
              <button
                className="nm rola"
                style={{ color: cor }}
                aria-label={`Rolar ${n}`}
                onClick={() =>
                  testa({ n, zona: dificuldade(s, tipo).zona, esp: on, mais, dona: ficha })
                }
              >
                {n}
              </button>
              <span className="b2" style={on ? { color: cor } : undefined}>
                +{(on ? 2 : 0) + mais}
              </span>
            </div>
            <div className="condesc">
              {por && <b className="warn">Mais difícil: {por}. </b>}
              {x}
            </div>
          </div>
        );
      })}
    </>
  );
}
