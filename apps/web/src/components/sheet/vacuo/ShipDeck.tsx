import type {
  CompiledTemplate,
  FieldOf,
  FieldValue,
  ListItem,
  ListItemFieldDef,
  SheetValues,
} from '@tabula/domain';
import { useState, type ReactNode } from 'react';
import type { Look } from './look';
import { breakdownItem, itemText, listOf, type Changes } from './rules';
import type { Aboard } from './ShipPlan';
import { ShipSide } from './ShipSide';
import { FieldsDialog, ItemDialog, type TestRequest } from './VacuoDialogs';

type OpenDialog =
  { kind: 'numeros' } | { kind: 'item'; title: string; list: string; item: ListItem | null };

const NUMBERS = [
  'nave_casco_max',
  'nave_casco',
  'nave_blindagem',
  'nave_motor',
  'nave_sensor',
  'nave_capsulas',
  'nave_combustivel',
  'nave_dias',
];

/** A nave com as janelas dela: serve para a da ficha e para a da campanha. */
export function ShipDeck({
  theme,
  compiled,
  values,
  crew = [],
  canShape,
  intro,
  children,
  onChange,
  onMoveCrew,
  newItemId,
  say,
  onTest,
}: {
  theme: Look;
  compiled: CompiledTemplate;
  values: SheetValues;
  /** Quem tem ficha na campanha: entra na planta sem precisar ser escrito na lista. */
  crew?: readonly Aboard[];
  canShape: boolean;
  intro?: ReactNode;
  children?: ReactNode;
  onChange: (fieldId: string, value: FieldValue) => void;
  onMoveCrew?: (id: string, place: string) => void;
  newItemId: () => string;
  say: (label: string, text: string) => void;
  onTest?: ((request: TestRequest) => void) | undefined;
}) {
  const [dialog, setDialog] = useState<OpenDialog | null>(null);
  const close = () => setDialog(null);
  const apply = (changes: Changes) => {
    for (const [id, value] of Object.entries(changes)) onChange(id, value);
  };
  const listed = listOf(values, 'nave_tripulacao');
  const people: Aboard[] = [
    ...crew,
    ...listed.map((item) => ({
      id: item.id,
      name: itemText(item, 'nome') || 'Sem nome',
      place: itemText(item, 'onde'),
    })),
  ];
  const field =
    dialog?.kind === 'item'
      ? (compiled.fieldsById.get(dialog.list) as FieldOf<'list'> | undefined)
      : undefined;
  return (
    <>
      <ShipSide
        values={values}
        people={people}
        canShape={canShape}
        intro={intro}
        newId={newItemId}
        apply={apply}
        say={say}
        onTest={onTest}
        onMove={(id, place) => {
          if (crew.some((person) => person.id === id)) return onMoveCrew?.(id, place);
          onChange(
            'nave_tripulacao',
            listed.map((item) =>
              item.id === id ? { ...item, values: { ...item.values, onde: place } } : item,
            ),
          );
        }}
        onEditItem={(title, list, item) => setDialog({ kind: 'item', title, list, item })}
        onEditNumbers={() => setDialog({ kind: 'numeros' })}
      >
        {children}
      </ShipSide>
      {dialog?.kind === 'numeros' && (
        <FieldsDialog
          theme={theme}
          onClose={close}
          title="Números da nave"
          fields={NUMBERS.flatMap((id) => {
            const number = compiled.fieldsById.get(id);
            return number ? [number as ListItemFieldDef] : [];
          })}
          values={values}
          onChange={onChange}
        />
      )}
      {dialog?.kind === 'item' && field && (
        <ItemDialog
          theme={theme}
          onClose={close}
          title={dialog.title}
          field={field}
          item={dialog.item}
          draw={
            dialog.list === 'nave_avarias' && !dialog.item
              ? { label: 'Sortear avaria', run: (set) => set(breakdownItem(values, Math.random)) }
              : undefined
          }
          onSave={(next) => {
            const { list, item } = dialog;
            const items = listOf(values, list);
            onChange(
              list,
              item
                ? items.map((old) => (old.id === item.id ? { ...old, values: next } : old))
                : [...items, { id: newItemId(), values: next }],
            );
            close();
          }}
          onDelete={() => {
            const { list, item } = dialog;
            onChange(
              list,
              listOf(values, list).filter((old) => old.id !== item?.id),
            );
            close();
          }}
        />
      )}
    </>
  );
}
