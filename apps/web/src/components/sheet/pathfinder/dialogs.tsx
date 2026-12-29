import {
  defaultValue,
  type FieldOf,
  type ListItem,
  type ListItemFieldDef,
  type PrimitiveValue,
  type SheetValues,
} from '@tabula/domain';
import { useMemo, useState, type ReactNode } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { cn } from '@/lib/utils';
import { formatNumber } from '../format';
import { PrimitiveInput } from '../fields';
import { useBook, type Book } from './catalog';
import { ActionGlyph, ClassCard } from './icons';
import type { Look } from './look';
import type { Choice } from './ProgressionView';
import {
  ANCESTRIES,
  attributeName,
  BACKGROUNDS,
  CLASSES,
  classOf,
  findAncestry,
  plain,
  skillName,
  textOf,
  VERSATILE_HERITAGES,
  type AncestryData,
  type ClassData,
} from './rules';

/** Janela nas cores da ficha (ela abre fora da folha, então leva o tema junto). */
export function Shell({
  theme,
  title,
  aside,
  wide = false,
  onClose,
  children,
}: {
  theme: Look;
  title: string;
  aside?: string | undefined;
  wide?: boolean;
  onClose: () => void;
  children: ReactNode;
}) {
  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        {...theme}
        className={cn('dark pf-cores pf-janela', wide && 'pf-janela-larga')}
      >
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription className={aside ? 'mut' : 'sr-only'}>
            {aside ?? title}
          </DialogDescription>
        </DialogHeader>
        <div className="pf-janela-corpo">{children}</div>
      </DialogContent>
    </Dialog>
  );
}

const Search = ({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) => (
  <input
    type="search"
    className="busca"
    aria-label={label}
    placeholder={label}
    value={value}
    onChange={(event) => onChange(event.target.value)}
  />
);

// ---------- Ancestralidade, herança, antecedente e classe ----------

const CHOICES: Record<Choice, readonly [title: string, aside: string]> = {
  ancestralidade: ['Escolha a ancestralidade', 'O povo do personagem.'],
  heranca: ['Escolha a herança', 'As versáteis servem para qualquer povo.'],
  antecedente: ['Escolha o antecedente', 'O que ele fazia antes de se aventurar.'],
  classe: ['Escolha a classe', 'O que ele faz numa aventura.'],
  caminho: ['Escolha o caminho', 'Cada um muda o jeito de jogar a classe.'],
};
interface Row {
  name: string;
  text: string;
  /** O que a busca também encontra. */
  also?: string;
}
function choiceRows(what: Choice, values: SheetValues): Row[] {
  switch (what) {
    case 'ancestralidade':
      return ANCESTRIES.map((one) => ({
        name: one.nome,
        text: [
          `${one.pv} PV`,
          `${formatNumber(one.deslocamento)} m`,
          one.sentidos.toLowerCase(),
          [
            ...one.aumentos.map((id) => `+${attributeName(id)}`),
            ...(one.livres > 0 ? [one.livres === 1 ? '+1 livre' : `+${one.livres} livres`] : []),
            ...one.falha.map((id) => `−${attributeName(id)}`),
          ].join(' '),
        ].join(', '),
      }));
    case 'heranca': {
      const ancestry = findAncestry(textOf(values, 'ancestralidade'));
      return [
        ...(ancestry?.herancas ?? []).map((name) => ({ name, text: ancestry?.nome ?? '' })),
        ...VERSATILE_HERITAGES.map((name) => ({ name, text: 'Versátil, para qualquer povo' })),
      ];
    }
    case 'antecedente':
      return BACKGROUNDS.map((one) => ({
        name: one.nome,
        also: one.en,
        text: [
          one.atributos.map(attributeName).join(' ou '),
          skillName(one.pericia),
          one.saber,
          `talento ${one.talento}`,
        ].join(', '),
      }));
    case 'classe':
      return CLASSES.map((one) => ({
        name: one.nome,
        also: one.en,
        text: `${one.pv} PV, ${one.chave.map(attributeName).join(' ou ')}`,
      }));
    case 'caminho':
      return (classOf(values)?.subclasse?.opcoes ?? []).map((name) => ({ name, text: '' }));
  }
}

/** As escolhas de quem o personagem é. A classe aparece em cartas; o resto, em lista. */
export function ChoiceDialog({
  theme,
  what,
  values,
  onAncestry,
  onClass,
  onName,
  onWrite,
  onClose,
}: {
  theme: Look;
  what: Choice;
  values: SheetValues;
  onAncestry: (entry: AncestryData) => void;
  onClass: (entry: ClassData) => void;
  /** Herança, antecedente ou caminho do livro. */
  onName: (name: string) => void;
  /** Um que não está no livro. */
  onWrite: (name: string) => void;
  onClose: () => void;
}) {
  const [search, setSearch] = useState('');
  const [own, setOwn] = useState('');
  const wanted = plain(search);
  const [title, aside] = CHOICES[what];
  const current = textOf(
    values,
    { antecedente: 'formacao', caminho: 'subclasse' }[what as string] ?? what,
  );
  const rows = choiceRows(what, values).filter(
    ({ name, also, text }) => !wanted || plain(`${name} ${also ?? ''} ${text}`).includes(wanted),
  );
  const pick = (name: string) => {
    const ancestry = what === 'ancestralidade' && ANCESTRIES.find(({ nome }) => nome === name);
    const entry = what === 'classe' && CLASSES.find(({ nome }) => nome === name);
    if (ancestry) onAncestry(ancestry);
    else if (entry) onClass(entry);
    else onName(name);
  };
  return (
    <Shell theme={theme} title={title} aside={aside} wide onClose={onClose}>
      <Search label="Buscar" value={search} onChange={setSearch} />
      {what === 'classe' ? (
        <div className="gal">
          {rows.map(({ name, text }) => (
            <button
              key={name}
              type="button"
              aria-pressed={name === current}
              onClick={() => pick(name)}
            >
              <span>
                <ClassCard id={CLASSES.find(({ nome }) => nome === name)?.id ?? ''} />
              </span>
              <b>{name}</b>
              <small>{text}</small>
            </button>
          ))}
        </div>
      ) : (
        <div className="fl">
          {rows.map(({ name, text }) => (
            <button
              key={name}
              type="button"
              className="fr"
              aria-pressed={name === current}
              onClick={() => pick(name)}
            >
              <span className="nm">
                <b>{name}</b>
                {text && <small>{text}</small>}
              </span>
              <span className="btn">{name === current ? 'Atual' : 'Escolher'}</span>
            </button>
          ))}
        </div>
      )}
      {rows.length === 0 && <p className="mut">Nada com esse nome no livro.</p>}
      {what === 'classe' && <p className="mut">Emblemas de game-icons.net, CC BY 3.0.</p>}
      <form
        className="linha pf-rodape"
        onSubmit={(event) => {
          event.preventDefault();
          if (own.trim()) onWrite(own.trim());
        }}
      >
        <input
          className="busca flex-1"
          aria-label="Escrever um próprio"
          placeholder="Ou escreva um próprio"
          maxLength={80}
          value={own}
          onChange={(event) => setOwn(event.target.value)}
        />
        <button type="submit" className="btn" disabled={!own.trim()}>
          Usar
        </button>
      </form>
    </Shell>
  );
}

// ---------- O livro ----------

const PAGE = 60;
/** Como uma lista do livro aparece. */
export interface BookView<K extends keyof Book> {
  list: K;
  /** O que entra na lista. */
  keep?: ((entry: Book[K]) => boolean) | undefined;
  /** A linha embaixo do nome. */
  describe: (entry: Book[K]) => ReactNode;
  /** O custo em ações. */
  cost?: ((entry: Book[K]) => string) | undefined;
  /** O texto inteiro, que abre com um toque no nome. */
  text?: ((entry: Book[K]) => string) | undefined;
  action: string;
  onPick: (entry: Book[K]) => void;
}
/** Uma lista do livro com busca, por nome nas duas línguas. */
export function BookList<K extends keyof Book>({
  list,
  keep,
  describe,
  cost,
  text,
  action,
  filters,
  onPick,
}: BookView<K> & {
  /** Os filtros, acima da lista. */
  filters?: ReactNode | undefined;
}) {
  const book = useBook(list);
  const [search, setSearch] = useState('');
  const [shown, setShown] = useState(PAGE);
  const [open, setOpen] = useState('');
  const wanted = plain(search);
  const found = useMemo(() => {
    if (!Array.isArray(book)) return [];
    const hits = book.filter(
      (entry) =>
        (!keep || keep(entry)) &&
        (!wanted || plain(entry.name).includes(wanted) || plain(entry.en).includes(wanted)),
    );
    // Quem começa com o que foi escrito vem antes.
    const rank = (entry: Book[K]) =>
      plain(entry.name).startsWith(wanted) || plain(entry.en).startsWith(wanted) ? 0 : 1;
    return wanted ? hits.sort((a, b) => rank(a) - rank(b)) : hits;
  }, [book, keep, wanted]);
  return (
    <>
      <Search
        label="Buscar em português ou inglês"
        value={search}
        onChange={(next) => {
          setSearch(next);
          setShown(PAGE);
        }}
      />
      <div className="cnt">
        {filters}
        <span className="mut">
          {book === null ? 'abrindo…' : Array.isArray(book) && `${found.length} no livro`}
        </span>
      </div>
      {book === 'erro' && (
        <p className="miss">Não deu para abrir a lista. Feche e tente de novo, com internet.</p>
      )}
      {Array.isArray(book) && found.length === 0 && (
        <p className="mut">Nada com esses filtros por aqui.</p>
      )}
      <div className="fl">
        {found.slice(0, shown).map((entry, index) => {
          const id = `${entry.name}:${index}`;
          const body = text?.(entry) ?? '';
          const price = cost?.(entry) ?? '';
          return (
            <article key={id} className="fr">
              <button
                type="button"
                className="nm"
                aria-expanded={body ? open === id : undefined}
                onClick={() => (body ? setOpen(open === id ? '' : id) : onPick(entry))}
              >
                <b>
                  {entry.name}
                  {entry.en !== entry.name && <em lang="en">{entry.en}</em>}{' '}
                  <ActionGlyph cost={price} size={13} />
                </b>
                <small>{describe(entry)}</small>
              </button>
              <button
                type="button"
                className="btn"
                aria-label={`${action} ${entry.name}`}
                onClick={() => onPick(entry)}
              >
                {action}
              </button>
              {open === id && <p>{body}</p>}
            </article>
          );
        })}
      </div>
      {found.length > shown && (
        <button type="button" className="btn" onClick={() => setShown(shown + PAGE)}>
          Mostrar mais, faltam {found.length - shown}
        </button>
      )}
    </>
  );
}
/** Escolher uma coisa do livro para a ficha. */
export function PickerDialog<K extends keyof Book>({
  theme,
  title,
  aside,
  footer,
  onWrite,
  onClose,
  ...view
}: BookView<K> & {
  theme: Look;
  title: string;
  aside?: string | undefined;
  filters?: ReactNode | undefined;
  footer?: ReactNode | undefined;
  /** Escrever um que não está no livro. */
  onWrite: () => void;
  onClose: () => void;
}) {
  return (
    <Shell theme={theme} title={title} aside={aside} wide onClose={onClose}>
      <BookList {...(view as unknown as BookView<K>)} />
      <div className="linha pf-rodape">
        <button type="button" className="lnk" onClick={onWrite}>
          Escrever um próprio
        </button>
        {footer}
      </div>
    </Shell>
  );
}

// ---------- Editar um item de lista ----------

export function ItemDialog({
  theme,
  title,
  field,
  item,
  start,
  hidden = [],
  onSave,
  onDelete,
  onClose,
}: {
  theme: Look;
  title: string;
  field: FieldOf<'list'>;
  item: ListItem | null;
  /** Com o que um item novo começa. */
  start?: Record<string, PrimitiveValue> | undefined;
  hidden?: readonly string[];
  onSave: (values: Record<string, PrimitiveValue>) => void;
  onDelete: () => void;
  onClose: () => void;
}) {
  const [draft, setDraft] = useState<Record<string, PrimitiveValue>>(() => ({
    ...Object.fromEntries(
      field.itemFields.map((entry) => [entry.id, defaultValue(entry) as PrimitiveValue]),
    ),
    ...start,
    ...item?.values,
  }));
  const skip = (id: string) =>
    hidden.includes(id) ||
    // O golpe que conta sozinho esconde o resultado; o escrito à mão esconde a conta.
    (field.id === 'ataques' &&
      (draft.auto === true
        ? ['bonus', 'dano']
        : ['categoria', 'soma_for', 'dado', 'potencia', 'golpeadora']
      ).includes(id));
  const row = (entry: ListItemFieldDef) => {
    const id = `pf-item-${entry.id}`;
    return (
      <div
        key={entry.id}
        className="campo"
        data-largo={entry.type === 'longtext' || undefined}
        data-tipo={entry.type}
      >
        <label htmlFor={id}>{entry.label}</label>
        <PrimitiveInput
          id={id}
          field={entry}
          value={draft[entry.id] ?? ''}
          onChange={(value) => setDraft((now) => ({ ...now, [entry.id]: value }))}
        />
        {entry.description && <small>{entry.description}</small>}
      </div>
    );
  };
  return (
    <Shell theme={theme} title={title} wide onClose={onClose}>
      <div className="campos">{field.itemFields.filter(({ id }) => !skip(id)).map(row)}</div>
      <div className="linha pf-rodape">
        <button type="button" className="btn main" onClick={() => onSave(draft)}>
          Guardar
        </button>
        {item && (
          <button type="button" className="lnk ruim" onClick={onDelete}>
            Apagar
          </button>
        )}
      </div>
    </Shell>
  );
}
