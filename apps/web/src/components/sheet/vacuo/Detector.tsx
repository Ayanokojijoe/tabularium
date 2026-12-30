import type { ListItem, SheetValues } from '@tabula/domain';
import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { itemNumber, listOf, numberOf, type Changes } from './rules';
import { Panel, Stepper } from './parts';

/** Um contato: ângulo (radianos) e distância do centro (0 a 1). */
export interface Contact {
  id: string;
  angle: number;
  distance: number;
}

const LIMIT = 14;
const RADIUS = 92;
const STEP_MS = 1400;

export const contactsOf = (values: SheetValues): Contact[] =>
  listOf(values, 'detector').map((item) => ({
    id: item.id,
    angle: itemNumber(item, 'a'),
    distance: itemNumber(item, 'r'),
  }));
const toItems = (contacts: readonly Contact[]): ListItem[] =>
  contacts.map(({ id, angle, distance }) => ({
    id,
    values: { a: Number(angle.toFixed(3)), r: Number(distance.toFixed(3)) },
  }));
const nearestOf = (contacts: readonly Contact[]) =>
  contacts.length > 0 ? Math.min(...contacts.map(({ distance }) => distance)) : null;

/** O apito do detector: mais rápido e mais agudo com o contato perto. */
function useBeep(nearest: number | null) {
  const [on, setOn] = useState(false);
  const audio = useRef<AudioContext | null>(null);
  const distance = useRef(nearest);
  useEffect(() => {
    distance.current = nearest;
  }, [nearest]);
  useEffect(() => {
    if (!on) return;
    let timer: ReturnType<typeof setTimeout>;
    const beep = () => {
      const context = audio.current;
      const near = distance.current;
      if (context) {
        const tone = context.createOscillator();
        const volume = context.createGain();
        const length = near === null ? 0.06 : 0.12;
        const start = context.currentTime;
        tone.type = 'triangle';
        tone.frequency.value = near === null ? 210 : 1350 - near * 700;
        volume.gain.setValueAtTime(0.0001, start);
        volume.gain.exponentialRampToValueAtTime(0.16, start + 0.01);
        volume.gain.exponentialRampToValueAtTime(0.0001, start + length);
        tone.connect(volume).connect(context.destination);
        tone.start();
        tone.stop(start + length);
      }
      timer = setTimeout(beep, near === null ? 1500 : 250 + near * 1150);
    };
    beep();
    return () => clearTimeout(timer);
  }, [on]);
  useEffect(() => () => void audio.current?.close(), []);
  // O navegador só deixa tocar depois de um toque da pessoa: o áudio nasce no botão.
  const toggle = () => {
    if (!on && typeof AudioContext !== 'undefined') {
      audio.current ??= new AudioContext();
      void audio.current.resume();
    }
    setOn(!on);
  };
  return { on, toggle };
}

function Visor({
  contacts,
  onAdd,
  onRemove,
}: {
  contacts: readonly Contact[];
  onAdd?: (contact: Omit<Contact, 'id'>) => void;
  onRemove?: (id: string) => void;
}) {
  const add = (event: MouseEvent<SVGSVGElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    const x = ((event.clientX - box.left) / box.width) * 200 - 100;
    const y = ((event.clientY - box.top) / box.height) * 200 - 100;
    const distance = Math.hypot(x, y) / RADIUS;
    if (distance <= 1) onAdd?.({ angle: Math.atan2(y, x), distance: Math.max(0.04, distance) });
  };
  return (
    <svg
      viewBox="-100 -100 200 200"
      className="vc-detector"
      role="img"
      aria-label={`Detector: ${contacts.length} ${contacts.length === 1 ? 'contato' : 'contatos'}`}
      {...(onAdd && { onClick: add, style: { cursor: 'crosshair' } })}
    >
      <circle r="97" className="vc-detector-vidro" />
      {[23, 46, 69, 92].map((radius) => (
        <circle key={radius} r={radius} />
      ))}
      <path d="M0 -92V92M-92 0H92M-65 -65L65 65M65 -65L-65 65" />
      <circle r="8" className="vc-detector-onda" />
      {contacts.map(({ id, angle, distance }) => (
        <g
          key={id}
          className="vc-contato"
          style={{
            transform: `translate(${Math.cos(angle) * distance * RADIUS}px, ${Math.sin(angle) * distance * RADIUS}px)`,
          }}
          onClick={(event) => {
            if (!onRemove) return;
            event.stopPropagation();
            onRemove(id);
          }}
        >
          <circle r="12" fill="transparent" stroke="none" />
          <circle r="5" />
        </g>
      ))}
      <circle r="3" className="vc-detector-eu" />
    </svg>
  );
}

const Reading = ({ nearest, range }: { nearest: number | null; range: number }) => (
  <p className="vc-metros">
    {nearest === null ? '--' : (nearest * range).toFixed(1).replace('.', ',')}
    <small> metros</small>
  </p>
);

/** O detector que o Mestre mostrou à tripulação. */
export function CrewDetector({ values }: { values: SheetValues }) {
  const contacts = contactsOf(values);
  const nearest = nearestOf(contacts);
  const sound = useBeep(nearest);
  return (
    <Panel
      title="Detector de movimento"
      className="vc-todo"
      actions={
        <button
          type="button"
          className="vc-bt vc-curto"
          aria-pressed={sound.on}
          onClick={sound.toggle}
        >
          Som
        </button>
      }
    >
      <div className="vc-rastreio">
        <Visor contacts={contacts} />
        <div>
          <Reading nearest={nearest} range={numberOf(values, 'detector_alcance', 40)} />
          <p className="vc-mudo">
            {contacts.length === 0
              ? 'Nada se mexe. Por enquanto.'
              : contacts.length === 1
                ? 'Um contato.'
                : `${contacts.length} contatos.`}
          </p>
        </div>
      </div>
    </Panel>
  );
}

/** O detector do Mestre: põe os contatos, faz andar e escolhe se a tripulação vê. */
export function GameMasterDetector({
  values,
  newId,
  apply,
}: {
  values: SheetValues;
  newId: () => string;
  apply: (changes: Changes) => void;
}) {
  const shared = values.detector_ligado === true;
  const [contacts, setContacts] = useState(() => contactsOf(values));
  const [range, setRange] = useState(() => numberOf(values, 'detector_alcance', 40));
  const [moving, setMoving] = useState(false);
  const nearest = nearestOf(contacts);
  const sound = useBeep(nearest);
  const latest = useRef({ contacts, shared, apply });
  useEffect(() => {
    latest.current = { contacts, shared, apply };
  });
  const change = (next: Contact[]) => {
    setContacts(next);
    if (shared) apply({ detector: toItems(next) });
  };
  useEffect(() => {
    if (!moving) return;
    const timer = setInterval(() => {
      const { contacts: now, shared: visible, apply: send } = latest.current;
      const next = now.map((contact) => ({
        ...contact,
        distance: Math.max(0.04, contact.distance - 0.02 - Math.random() * 0.05),
        angle: contact.angle + (Math.random() - 0.5) * 0.22,
      }));
      setContacts(next);
      if (visible && next.length > 0) send({ detector: toItems(next) });
    }, STEP_MS);
    return () => clearInterval(timer);
  }, [moving]);
  return (
    <Panel
      title="Detector de movimento"
      actions={
        <button
          type="button"
          className="vc-bt vc-curto"
          aria-pressed={shared}
          onClick={() =>
            apply({
              detector_ligado: !shared,
              detector_alcance: range,
              // Desligado, os contatos ficam só com o Mestre.
              detector: shared ? [] : toItems(contacts),
            })
          }
        >
          {shared ? 'A tripulação vê' : 'Mostrar à tripulação'}
        </button>
      }
    >
      <div className="vc-rastreio">
        <Visor
          contacts={contacts}
          onAdd={(contact) => change([...contacts, { ...contact, id: newId() }].slice(-LIMIT))}
          onRemove={(id) => change(contacts.filter((contact) => contact.id !== id))}
        />
        <div>
          <Reading nearest={nearest} range={range} />
          <p className="vc-mudo">Toque no visor para pôr um contato. Toque nele para tirar.</p>
          <Stepper
            label="Alcance em metros"
            value={range}
            min={5}
            max={200}
            step={5}
            onChange={(next) => {
              setRange(next);
              if (shared) apply({ detector_alcance: next });
            }}
          />
          <div className="vc-botoes">
            <button
              type="button"
              className="vc-bt vc-curto"
              aria-pressed={moving}
              onClick={() => setMoving(!moving)}
            >
              {moving ? 'Parar os contatos' : 'Contatos se aproximam'}
            </button>
            <button
              type="button"
              className="vc-bt vc-curto"
              aria-pressed={sound.on}
              onClick={sound.toggle}
            >
              Som
            </button>
            <button
              type="button"
              className="vc-bt vc-curto"
              onClick={() =>
                change(
                  Array.from({ length: 1 + Math.floor(Math.random() * 5) }, () => ({
                    id: newId(),
                    angle: Math.random() * 2 * Math.PI,
                    distance: 0.45 + Math.random() * 0.55,
                  })),
                )
              }
            >
              Sortear
            </button>
            <button type="button" className="vc-bt vc-curto" onClick={() => change([])}>
              Limpar
            </button>
          </div>
        </div>
      </div>
    </Panel>
  );
}
