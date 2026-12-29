import type { LucideIcon } from 'lucide-react';
import type { CSSProperties, ReactNode } from 'react';
import { useId } from 'react';
import { cn } from '@/lib/utils';
import { useDraft } from '../use-draft';
import { formatNumber } from '../format';
import './vacuo.css';

/** Painel de bordo: título na aba do canto e ações à direita. */
export function Panel({
  title,
  actions,
  className,
  children,
}: {
  title: string;
  actions?: ReactNode;
  className?: string | undefined;
  children: ReactNode;
}) {
  return (
    <section className={cn('vc-painel', className)} aria-label={title}>
      <div className="vc-painel-topo">
        <h2>{title}</h2>
        {actions && <span className="vc-acoes">{actions}</span>}
      </div>
      {children}
    </section>
  );
}

/** Uma medida (Vida, casco…): ícone, nome, valor e o que se faz com ela. */
export function Measure({
  icon: Icon,
  label,
  value,
  of,
  children,
}: {
  icon: LucideIcon;
  label: string;
  value: number;
  of?: number;
  children: ReactNode;
}) {
  return (
    <div className="vc-medida">
      <Icon aria-hidden />
      <h3>{label}</h3>
      <b>
        {value} {of !== undefined && <small>de {of}</small>}
      </b>
      {children}
    </div>
  );
}

/** Casas que se marcam com um toque; tocar na última cheia a esvazia. */
export function Cells({
  label,
  value,
  max,
  kind,
  onChange,
}: {
  label: string;
  value: number;
  max: number;
  kind: 'vida' | 'estresse' | 'radiacao' | 'ar' | 'pontos';
  onChange: (value: number) => void;
}) {
  return (
    <div
      className="vc-casas"
      data-tipo={kind}
      role="group"
      aria-label={`${label}: ${value} de ${max}`}
    >
      {Array.from({ length: Math.max(0, max) }, (_, index) => (
        <button
          key={index}
          type="button"
          aria-pressed={index < value}
          aria-label={`${label}: ${index + 1}`}
          style={{ '--i': index } as CSSProperties}
          onClick={() => onChange(value === index + 1 ? index : index + 1)}
        />
      ))}
    </div>
  );
}

/** Menos, valor, mais. */
export function Stepper({
  label,
  value,
  min = 0,
  max = 99,
  step = 1,
  signed = false,
  hideLabel = false,
  hint,
  onChange,
}: {
  label: string;
  value: number;
  min?: number;
  max?: number;
  step?: number;
  signed?: boolean;
  hideLabel?: boolean;
  hint?: string | undefined;
  onChange: (value: number) => void;
}) {
  return (
    <div className="vc-passos" role="group" aria-label={label}>
      <span className={hideLabel ? 'sr-only' : 'vc-rotulo'}>{label}</span>
      <div>
        <button
          type="button"
          aria-label={`${label}: menos`}
          disabled={value <= min}
          onClick={() => onChange(Math.max(min, value - step))}
        >
          −
        </button>
        <b>{formatNumber(value, signed)}</b>
        <button
          type="button"
          aria-label={`${label}: mais`}
          disabled={value >= max}
          onClick={() => onChange(Math.min(max, value + step))}
        >
          +
        </button>
      </div>
      {hint && <small>{hint}</small>}
    </div>
  );
}

/** Campo de texto da folha: grava ao parar de digitar. */
export function TextLine({
  label,
  value,
  rows,
  placeholder,
  readOnly = false,
  className,
  onChange,
}: {
  label: string;
  value: string;
  /** Com linhas, vira um texto longo. */
  rows?: number;
  placeholder?: string;
  readOnly?: boolean;
  className?: string;
  onChange: (value: string) => void;
}) {
  const id = useId();
  const draft = useDraft(value, onChange, 400);
  const props = {
    id,
    placeholder,
    readOnly,
    value: draft.draft,
    onBlur: draft.blur,
    onChange: (event: { target: { value: string } }) => draft.change(event.target.value),
  };
  return (
    <div className={cn('vc-linha', className)}>
      <label htmlFor={id} className="vc-rotulo">
        {label}
      </label>
      {rows ? (
        <textarea rows={rows} maxLength={10_000} {...props} />
      ) : (
        <input maxLength={200} {...props} />
      )}
    </div>
  );
}

/** Batimento: acelera com o Estresse, encolhe com a Vida e some em zero. */
export function Heartbeat({ life, max, stress }: { life: number; max: number; stress: number }) {
  const height = life <= 0 || max <= 0 ? 0 : Math.max(0.35, life / max);
  const beats = 3 + Math.floor(stress / 2);
  const width = 300 / beats;
  let path = 'M0 20';
  for (let beat = 0; height > 0 && beat < beats; beat++) {
    const peak = (beat % 2 ? 1 : 0.8) * height;
    path +=
      `H${beat * width + width * 0.3}l${width * 0.07} ${-4 * height}l${width * 0.07} ${4 * height}` +
      `h${width * 0.06}l${width * 0.05} 4l${width * 0.07} ${-22 * peak}l${width * 0.08} ${31 * peak}` +
      `l${width * 0.06} ${-13 * peak}V20`;
  }
  path += 'H300';
  return (
    <svg
      aria-hidden
      className="vc-batimento"
      viewBox="0 0 300 40"
      preserveAspectRatio="none"
      style={{ '--ritmo': `${Math.max(0.9, 3.2 - stress * 0.23)}s` } as CSSProperties}
    >
      <path d={path} />
      <path d={path} className="vc-pulso" pathLength={100} />
    </svg>
  );
}

/** Capacete no lugar do retrato que falta. */
export const Helmet = () => (
  <svg aria-hidden viewBox="0 0 64 64" className="vc-capacete">
    <path d="M32 7c-13.500 0-23 9.700-23 23 0 8 3.200 14.600 8.600 18.800h28.800C51.800 44.600 55 38 55 30 55 16.700 45.500 7 32 7Zm0 7c9.600 0 16 6.200 16 15.500S42 44 32 44s-16-5.200-16-14.500S22.400 14 32 14Z" />
    <path
      d="M21 28.500C21.600 22.800 25.300 19 31 18.500c-4.300 2-7 5.600-7.400 10.400Z"
      opacity=".7"
    />
    <path d="M5 25h3v11H5zM56 25h3v11h-3zM16 51h32l4 6H12Z" />
  </svg>
);

/** O fundo do cartão da ficha: a mira do detector. */
export const Scanner = () => (
  <svg aria-hidden viewBox="0 0 200 200" className="vc-radar">
    <circle cx="100" cy="100" r="30" />
    <circle cx="100" cy="100" r="60" strokeDasharray="3 6" />
    <circle cx="100" cy="100" r="92" />
    <path d="M100 0V200M0 100H200" />
  </svg>
);
