import type { ListItem, SheetValues } from '@tabula/domain';
import { FuelIcon, RocketIcon, WindIcon } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { formatNumber } from '../format';
import { SHIP_MODELS, SHIP_SYSTEMS } from './catalog';
import { Cells, Measure, Panel, TextLine } from './parts';
import {
  itemText,
  listOf,
  numberOf,
  setSystem,
  SHIP_ROOMS,
  shipAir,
  shipFromModel,
  shipImpact,
  SYSTEM_LABELS,
  systemState,
  textOf,
  type Changes,
} from './rules';
import { shapeOf, SHIP_SHAPES } from './ship-plan';
import { ShipPlan, type Aboard } from './ShipPlan';
import type { TestRequest } from './VacuoDialogs';

const NUMBERS = [
  ['nave_blindagem', 'Blindagem', false],
  ['nave_motor', 'Motor', true],
  ['nave_sensor', 'Sensor', true],
  ['nave_capsulas', 'Cápsulas', false],
] as const;

/** A nave da tripulação: situação, planta, sistemas e o que quebrou. */
export function ShipSide({
  values,
  newId,
  apply,
  say,
  people,
  canShape,
  intro,
  children,
  onMove,
  onTest,
  onEditNumbers,
  onEditItem,
}: {
  values: SheetValues;
  newId: () => string;
  apply: (changes: Changes) => void;
  say: (label: string, text: string) => void;
  people: readonly Aboard[];
  /** O desenho da nave pode ser trocado (o sistema tem o campo, ou a nave é da campanha). */
  canShape: boolean;
  /** Antes dos painéis (ex.: de quem é a nave). */
  intro?: ReactNode;
  /** Painéis a mais, depois da situação (ex.: o detector). */
  children?: ReactNode;
  onMove: (id: string, place: string) => void;
  /** Sem ele (o Mestre, que não tem personagem), os testes não aparecem. */
  onTest?: ((request: TestRequest) => void) | undefined;
  onEditNumbers: () => void;
  onEditItem: (title: string, list: string, item: ListItem | null) => void;
}) {
  // Na planta: quem se leva a outro lugar, ou os compartimentos que trocam de posição.
  const [walking, setWalking] = useState<string | null>(null);
  const [arranging, setArranging] = useState(false);
  const [first, setFirst] = useState<string | null>(null);
  const hull = numberOf(values, 'nave_casco', 5);
  const hullMax = numberOf(values, 'nave_casco_max', 5);
  const air = numberOf(values, 'nave_ar', 10);
  const fuel = numberOf(values, 'nave_combustivel');
  const rooms = listOf(values, 'nave_comodos');
  const text = (id: string, label: string, className?: string) => (
    <TextLine
      label={label}
      value={textOf(values, id)}
      {...(className && { className })}
      onChange={(value) => apply({ [id]: value })}
    />
  );
  const shape = shapeOf(values);
  const listed = new Set(listOf(values, 'nave_tripulacao').map(({ id }) => id));
  /** Os personagens da campanha, que sobem a bordo sozinhos. */
  const crew = people.filter(({ id }) => !listed.has(id));
  const walker = people.find(({ id }) => id === walking);
  const passTurn = (long: boolean) => {
    const next = shipAir(values, long);
    apply({ nave_ar: next });
    say('Ar da nave', next === air ? 'Ar estável.' : `${next} de 10.`);
  };
  const engine = systemState(values, 'sis_motor');
  const maneuver = numberOf(values, 'nave_motor') - (engine === 1 ? 2 : 0);
  const tests = [
    ['Manobrar', 'pilotagem', 'Motor', maneuver, engine === 2],
    [
      'Procurar',
      'tecnologia',
      'Sensor',
      numberOf(values, 'nave_sensor'),
      systemState(values, 'sis_sensores') === 2,
    ],
    ['Consertar', 'maquinario', 'Oficina', 0, false],
  ] as const;
  const items = (
    list: string,
    title: string,
    empty: string,
    line: (item: ListItem) => string,
    done?: string,
  ) => {
    const all = listOf(values, list);
    if (all.length === 0) return <p className="vc-mudo">{empty}</p>;
    return (
      <ul className="vc-lista">
        {all.map((item) => (
          <li key={item.id} data-feito={done ? item.values[done] === true : undefined}>
            <button type="button" className="vc-item" onClick={() => onEditItem(title, list, item)}>
              <b>{itemText(item, 'nome')}</b>
              {line(item) && <small>{line(item)}</small>}
            </button>
          </li>
        ))}
      </ul>
    );
  };

  return (
    <div className="vc-nave">
      {intro}
      <Panel
        title={textOf(values, 'nave_nome') || 'Nave'}
        actions={
          <>
            <button type="button" className="vc-bt vc-curto" onClick={onEditNumbers}>
              Editar números
            </button>
            <select
              aria-label="Usar um modelo"
              value=""
              onChange={(event) => {
                const model = SHIP_MODELS.find(({ name }) => name === event.target.value);
                if (model) apply(shipFromModel(model, newId));
              }}
            >
              <option value="">Modelo</option>
              {SHIP_MODELS.map(({ name }) => (
                <option key={name}>{name}</option>
              ))}
            </select>
          </>
        }
      >
        <div className="vc-dupla">
          {text('nave_nome', 'Nome', 'vc-todo')}
          {text('nave_modelo', 'Classe')}
          {text('nave_computador', 'Computador')}
          {text('nave_tamanho', 'Tamanho')}
          {text('nave_carga', 'Carga')}
          {text('nave_destino', 'Destino')}
          <div className="vc-linha">
            <span className="vc-rotulo">Dias até lá</span>
            <span className="vc-valor">{formatNumber(numberOf(values, 'nave_dias'))}</span>
          </div>
        </div>
        <div className="vc-numeros">
          {NUMBERS.map(([id, label, signed]) => (
            <span key={id}>
              {label}
              <b>{formatNumber(numberOf(values, id), signed)}</b>
            </span>
          ))}
          <button
            type="button"
            aria-label={`Combustível ${fuel}. Gastar 1`}
            disabled={fuel <= 0}
            onClick={() => apply({ nave_combustivel: fuel - 1 })}
          >
            <span>
              <FuelIcon aria-hidden /> Combustível
            </span>
            <b>{fuel}</b>
          </button>
        </div>
      </Panel>

      <Panel
        title="Situação"
        className={values.nave_alerta === true ? 'vc-em-alerta' : undefined}
        actions={
          <button
            type="button"
            className="vc-bt vc-curto"
            aria-pressed={values.nave_alerta === true}
            onClick={() => apply({ nave_alerta: values.nave_alerta !== true })}
          >
            Alerta vermelho
          </button>
        }
      >
        <Measure icon={RocketIcon} label="Casco" value={hull} of={hullMax}>
          <button
            type="button"
            className="vc-bt vc-curto"
            disabled={hull <= 0}
            onClick={() => {
              const { changes, notes } = shipImpact(values, newId, Math.random);
              apply(changes);
              say('Impacto', `${notes.join('. ') || 'Só o susto e a sirene'}.`);
            }}
          >
            Impacto
          </button>
          <button
            type="button"
            className="vc-bt vc-curto"
            disabled={hull >= hullMax}
            onClick={() => apply({ nave_casco: hull + 1 })}
          >
            Reparar
          </button>
        </Measure>
        <Cells
          label="Casco"
          kind="vida"
          value={hull}
          max={hullMax}
          onChange={(value) => apply({ nave_casco: value })}
        />
        {hull <= 0 && <p className="vc-alerta">Destruída. Dá tempo de chegar ao bote?</p>}
        <Measure icon={WindIcon} label="Ar da nave" value={air} of={10}>
          <button type="button" className="vc-bt vc-curto" onClick={() => passTurn(false)}>
            Turno
          </button>
          <button type="button" className="vc-bt vc-curto" onClick={() => passTurn(true)}>
            Turno longo
          </button>
        </Measure>
        <Cells
          label="Ar da nave"
          kind="ar"
          value={air}
          max={10}
          onChange={(value) => apply({ nave_ar: value })}
        />
        {air <= 0 && (
          <p className="vc-alerta">Sem ar. Todos sem traje fazem Resistência a cada rodada.</p>
        )}
        {onTest && (
          <div className="vc-botoes">
            {tests.map(([label, target, name, value, off]) => (
              <button
                key={label}
                type="button"
                className="vc-bt"
                disabled={off}
                onClick={() =>
                  onTest({
                    label: `${label} a nave`,
                    target,
                    ...(value !== 0 && { extra: { name, value } }),
                  })
                }
              >
                {label}
                {value !== 0 && ` ${formatNumber(value, true)}`}
              </button>
            ))}
          </div>
        )}
      </Panel>

      {children}

      <Panel
        title="Planta"
        className="vc-todo"
        actions={
          <>
            {canShape && (
              <select
                aria-label="Desenho da nave"
                value={shape}
                onChange={(event) => apply({ nave_planta: event.target.value })}
              >
                {SHIP_SHAPES.map(([id, name]) => (
                  <option key={id} value={id}>
                    {name}
                  </option>
                ))}
              </select>
            )}
            <button
              type="button"
              className="vc-bt vc-curto"
              aria-pressed={arranging}
              disabled={rooms.length < 2}
              onClick={() => {
                setArranging(!arranging);
                setFirst(null);
                setWalking(null);
              }}
            >
              Arrumar
            </button>
          </>
        }
      >
        <p className="vc-mudo" role="status">
          {walker
            ? `Para onde ${walker.name} vai? Toque no compartimento.`
            : arranging
              ? first
                ? 'Toque em outro compartimento para trocar os dois de lugar.'
                : 'Toque no compartimento que quer mudar de lugar.'
              : 'Toque em um compartimento para mudar a situação dele.'}
        </p>
        <ShipPlan
          shape={shape}
          rooms={rooms}
          people={people}
          hull={hull}
          hullMax={hullMax}
          engine={engine < 2 && systemState(values, 'sis_reator') < 2 && fuel > 0}
          alert={values.nave_alerta === true}
          marked={first ?? undefined}
          action={walker ? 'Ir para cá' : arranging ? 'Trocar de lugar' : 'Mudar a situação'}
          onPlace={
            walker &&
            ((place) => {
              onMove(walker.id, place);
              setWalking(null);
            })
          }
          onRoom={(room) => {
            if (!arranging) return onEditItem('Compartimento', 'nave_comodos', room);
            if (!first || first === room.id) return setFirst(first ? null : room.id);
            const other = rooms.find(({ id }) => id === first);
            setFirst(null);
            if (!other) return;
            apply({
              nave_comodos: rooms.map((item) =>
                item.id === room.id ? other : item.id === first ? room : item,
              ),
            });
          }}
        />
        {people.length > 0 && (
          <div className="vc-botoes" role="group" aria-label="Levar alguém">
            {people.map(({ id, name, place }) => (
              <button
                key={id}
                type="button"
                className="vc-bt vc-curto"
                aria-pressed={walking === id}
                onClick={() => {
                  setWalking(walking === id ? null : id);
                  setArranging(false);
                  setFirst(null);
                }}
              >
                {name}
                <small className="vc-mudo">{place || 'sem lugar'}</small>
              </button>
            ))}
          </div>
        )}
        <div className="vc-botoes">
          {SHIP_ROOMS.filter((name) => !rooms.some((room) => itemText(room, 'nome') === name)).map(
            (name) => (
              <button
                key={name}
                type="button"
                className="vc-bt vc-curto"
                onClick={() =>
                  apply({
                    nave_comodos: [
                      ...rooms,
                      { id: newId(), values: { nome: name, estado: 'normal' } },
                    ],
                  })
                }
              >
                + {name}
              </button>
            ),
          )}
          <button
            type="button"
            className="vc-bt vc-curto"
            onClick={() => onEditItem('Compartimento', 'nave_comodos', null)}
          >
            + Outro
          </button>
        </div>
      </Panel>

      <Panel title="Sistemas" className="vc-todo">
        <div className="vc-sistemas">
          {SHIP_SYSTEMS.map(([id, name, faulty, off]) => {
            const state = systemState(values, id);
            return (
              <button
                key={id}
                type="button"
                data-estado={state}
                aria-label={`${name}: ${SYSTEM_LABELS[state]?.toLowerCase()}. Trocar`}
                onClick={() => apply(setSystem(id, (state + 1) % 3))}
              >
                <b>{name}</b>
                <span>{SYSTEM_LABELS[state]}</span>
                {state > 0 && <small>{state === 1 ? faulty : off}</small>}
              </button>
            );
          })}
        </div>
      </Panel>

      <Panel
        title={`Tripulação: ${people.length}`}
        actions={
          <button
            type="button"
            className="vc-bt vc-forte vc-curto"
            onClick={() => onEditItem('Tripulante', 'nave_tripulacao', null)}
          >
            Pôr pessoa
          </button>
        }
      >
        {crew.map(({ id, name, place }) => (
          <div key={id} className="vc-regra">
            <b>{name}</b>
            <small className="vc-mudo">{place || 'Personagem da campanha'}</small>
          </div>
        ))}
        {items(
          'nave_tripulacao',
          'Tripulante',
          crew.length > 0 ? '' : 'Ninguém na lista. Se há cápsula aberta, falta alguém.',
          (item) => [itemText(item, 'funcao'), itemText(item, 'onde')].filter(Boolean).join(', '),
        )}
      </Panel>
      <Panel
        title="Avarias"
        actions={
          <button
            type="button"
            className="vc-bt vc-forte vc-curto"
            onClick={() => onEditItem('Avaria', 'nave_avarias', null)}
          >
            Nova
          </button>
        }
      >
        {items(
          'nave_avarias',
          'Avaria',
          'Tudo funcionando.',
          (item) => (item.values.consertada === true ? 'Consertada' : itemText(item, 'efeito')),
          'consertada',
        )}
      </Panel>
      <Panel
        title="Armas da nave"
        actions={
          <button
            type="button"
            className="vc-bt vc-forte vc-curto"
            onClick={() => onEditItem('Arma da nave', 'nave_armas', null)}
          >
            Pôr arma
          </button>
        }
      >
        {items('nave_armas', 'Arma da nave', 'Desarmada.', (item) =>
          [
            `Bônus ${formatNumber(Number(item.values.bonus ?? 0), true)}, dano ${Number(item.values.dano ?? 1)}`,
            itemText(item, 'descricao'),
          ]
            .filter(Boolean)
            .join('. '),
        )}
      </Panel>
      <Panel title="Diário de bordo">
        <TextLine
          label="O que aconteceu a bordo"
          rows={5}
          value={textOf(values, 'nave_diario')}
          onChange={(value) => apply({ nave_diario: value })}
        />
      </Panel>
    </div>
  );
}
