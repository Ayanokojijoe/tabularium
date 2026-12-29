import { Section } from './parts';
import { CUSTOM, THEME_COLORS, type useTheme } from './themes';

/** Os temas prontos e o personalizado, cor por cor. */
export function Colors({ theme }: { theme: ReturnType<typeof useTheme> }) {
  const { current, all } = theme;
  return (
    <Section title="Cores">
      <div className="cores">
        {all.map((one) => (
          <button
            key={one.id}
            type="button"
            className="amostra"
            aria-pressed={current.id === one.id}
            onClick={() => theme.pick(one.id)}
          >
            <span style={{ background: one.panel, borderColor: one.line, color: one.ink }}>
              Aa
              <i style={{ background: one.accent }} />
            </span>
            {one.name}
          </button>
        ))}
      </div>
      {current.id === CUSTOM ? (
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
          {THEME_COLORS.map(([color, label]) => (
            <label key={color}>
              <span className="lab">{label}</span>
              <input
                type="color"
                value={current[color]}
                onChange={(event) => theme.paint(color, event.target.value)}
              />
            </label>
          ))}
        </div>
      ) : (
        <button type="button" className="lk ac mt-4 underline" onClick={theme.customize}>
          Editar as cores de {current.name}
        </button>
      )}
    </Section>
  );
}
