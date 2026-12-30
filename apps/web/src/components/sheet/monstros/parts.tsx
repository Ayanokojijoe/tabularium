import { ChevronUpIcon, Trash2Icon } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { useDice } from './dice';
import glyphs from './glyphs.json';

export type GlyphName = keyof typeof glyphs;

/** Desenhos do game-icons.net (CC BY 3.0). */
export function Glyph({ name, size = 22 }: { name: GlyphName; size?: number }) {
  return (
    <svg viewBox="0 0 512 512" width={size} height={size} aria-hidden className="shrink-0">
      <path fill="currentColor" d={glyphs[name]} />
    </svg>
  );
}

/** A faixa de pontas cortadas e o painel dela. */
export function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section aria-label={title}>
      <div className="fx">
        <h2 className="fc">{title}</h2>
      </div>
      <div className="pan">{children}</div>
    </section>
  );
}

export function Field({
  label,
  className,
  children,
}: {
  label: string;
  className?: string | undefined;
  children: ReactNode;
}) {
  return (
    <label className={cn('block min-w-0', className)}>
      <span className="lab">{label}</span>
      {children}
    </label>
  );
}

export function Text({
  label,
  value,
  onChange,
  className,
  center = false,
  ...rest
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  className?: string;
  /** Um número no meio do campo. */
  center?: boolean;
  placeholder?: string;
  maxLength?: number;
}) {
  return (
    <Field label={label} className={className}>
      <input
        {...rest}
        value={value}
        style={center ? { textAlign: 'center' } : undefined}
        onChange={(event) => onChange(event.target.value)}
      />
    </Field>
  );
}

/** Um número inteiro. Dá para apagar e escrever outro: só vale o que cabe entre os limites. */
export function Count({
  value,
  min = 1,
  max,
  onChange,
  ...rest
}: {
  value: number;
  min?: number;
  max: number;
  onChange: (value: number) => void;
  'aria-label'?: string;
}) {
  const [typed, setTyped] = useState<string | null>(null);
  return (
    <input
      {...rest}
      type="number"
      min={min}
      max={max}
      value={typed ?? value}
      style={{ textAlign: 'center' }}
      onChange={(event) => {
        setTyped(event.target.value);
        const next = Number(event.target.value);
        if (event.target.value && Number.isInteger(next) && next >= min && next <= max) {
          onChange(next);
        }
      }}
      onBlur={() => setTyped(null)}
    />
  );
}

export function Area({
  label,
  value,
  onChange,
  className,
  maxLength = 3000,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  className?: string;
  maxLength?: number;
}) {
  return (
    <Field label={label} className={className}>
      <textarea
        rows={3}
        value={value}
        maxLength={maxLength}
        onChange={(event) => onChange(event.target.value)}
      />
    </Field>
  );
}

export function Select({
  label,
  value,
  options,
  onChange,
  className,
}: {
  label: string;
  value: string | number;
  options: readonly (readonly [string | number, string])[];
  onChange: (value: string) => void;
  className?: string;
}) {
  return (
    <Field label={label} className={className}>
      <select value={value} onChange={(event) => onChange(event.target.value)}>
        {options.map(([id, name]) => (
          <option key={id} value={id}>
            {name}
          </option>
        ))}
      </select>
    </Field>
  );
}

/** Um número da ficha que rola ao toque. */
export function Roll({
  what,
  dice,
  children,
}: {
  what: string;
  dice: string;
  children: ReactNode;
}) {
  const roll = useDice();
  return (
    <button type="button" className="rl" title={`Rolar ${what}`} onClick={() => roll(what, dice)}>
      {children}
    </button>
  );
}

/** Um texto com os dados dele ("2d6+3") prontos para rolar. */
export function RollingText({ what, text }: { what: string; text: string }) {
  return text.split(/(\b\d*d\d+(?:[+-]\d+)?\b)/).map((part, index) =>
    index % 2 ? (
      <Roll key={index} what={what} dice={part}>
        {part}
      </Roll>
    ) : (
      part
    ),
  );
}

/** Subir e tirar, ao lado do nome. */
export function Order<T extends { name: string }>({
  items,
  index,
  onChange,
}: {
  items: readonly T[];
  index: number;
  onChange: (items: T[]) => void;
}) {
  const name = items[index]?.name ?? '';
  return (
    <span className="col-span-2 flex justify-end">
      <button
        type="button"
        className="ib"
        disabled={index === 0}
        aria-label={`Subir ${name}`}
        title="Subir"
        onClick={() => {
          const next = [...items];
          next.splice(index - 1, 0, ...next.splice(index, 1));
          onChange(next);
        }}
      >
        <ChevronUpIcon size={20} />
      </button>
      <button
        type="button"
        className="ib"
        aria-label={`Tirar ${name}`}
        title={`Tirar ${name}`}
        onClick={() => onChange(items.filter((_, at) => at !== index))}
      >
        <Trash2Icon size={20} />
      </button>
    </span>
  );
}
