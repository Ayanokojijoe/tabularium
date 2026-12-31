import {
  computeDerived,
  PORTRAIT_LARGE_SIDE,
  valueProblem,
  type CompiledTemplate,
  type DerivedValues,
  type FieldValue,
  type Portrait,
  type SheetValues,
} from '@tabula/domain';
import {
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { toast } from 'sonner';
import { useServices } from '@/app/services-context';
import { downloadFile } from '@/lib/browser-files';
import { BonusesButton, type BonusEditor } from '../Bonuses';
import { RollContext } from '../roll-context';
import { SheetBar } from '../SheetBar';
import { useBoarding } from './boarding';
import { computedOf, numberOf } from './rules';
import { ShipPanel } from './ShipPanel';
import './one-piece.css';

/** O que a página da ficha manda para cá (ver `packages/one-piece/src/tabularium.tsx`). */
type Incoming =
  | { op: 'pronta' }
  | { op: 'muda'; valores: Record<string, unknown> }
  | { op: 'mudaDe'; id: string; valores: Record<string, unknown> }
  | { op: 'rola'; id: number; titulo: string; conta: string }
  | { op: 'nome'; nome: string }
  | { op: 'retrato'; img: string }
  | { op: 'cria'; nome: string; img: string; valores: Record<string, unknown> }
  | { op: 'abre'; id: string }
  | { op: 'salva'; id: number; nome: string; arquivo: Blob }
  | { op: 'navio' };

/** Só os campos do sistema, com valores que ele aceita. */
export function acceptedValues(
  compiled: CompiledTemplate,
  values: Record<string, unknown>,
): [string, FieldValue][] {
  return Object.entries(values).filter((entry): entry is [string, FieldValue] => {
    const field = compiled.fieldsById.get(entry[0]);
    return field !== undefined && valueProblem(field, entry[1] as FieldValue) === undefined;
  });
}

/** Imagem em data URL para arquivo, sem `fetch` (a CSP do app não o deixa ler `data:`). */
export function imageFile(source: string): Blob | null {
  const match = /^data:(image\/(?:png|jpeg|webp));base64,([A-Za-z0-9+/=]+)$/.exec(source);
  if (!match) return null;
  const bytes = Uint8Array.from(atob(match[2] as string), (char) => char.charCodeAt(0));
  return new Blob([bytes], { type: match[1] as string });
}

/**
 * A página da ficha dentro de um iframe da mesma origem. `message` é o que ela mostra: vai
 * quando ela diz que está pronta e a cada mudança.
 */
export function OnePiecePage({
  title,
  message,
  onMessage,
}: {
  title: string;
  message: Record<string, unknown>;
  onMessage: (incoming: Incoming, reply: (message: Record<string, unknown>) => void) => void;
}) {
  const frame = useRef<HTMLIFrameElement>(null);
  const [ready, setReady] = useState(false);
  const [height, setHeight] = useState<number>();
  const send = useCallback((outgoing: Record<string, unknown>) => {
    frame.current?.contentWindow?.postMessage(outgoing, window.location.origin);
  }, []);

  const handler = useRef(onMessage);
  useEffect(() => {
    handler.current = onMessage;
  }, [onMessage]);
  useEffect(() => {
    const listen = (event: MessageEvent) => {
      if (event.source !== frame.current?.contentWindow) return;
      if (event.origin !== window.location.origin) return;
      const incoming = event.data as (Incoming & { de?: string }) | null;
      if (incoming?.de !== 'one-piece') return;
      if (incoming.op === 'pronta') setReady(true);
      else if (incoming.op === 'salva') {
        const { id, nome, arquivo } = incoming;
        void downloadFile({ filename: nome, content: arquivo, type: arquivo.type }).then(
          (foi) => send({ op: 'salvou', id, foi }),
          () => send({ op: 'salvou', id, foi: false }),
        );
      } else handler.current(incoming, send);
    };
    window.addEventListener('message', listen);
    return () => window.removeEventListener('message', listen);
  }, [send]);
  useEffect(() => {
    if (ready) send(message);
  }, [ready, message, send]);

  // Ocupa do ponto em que está até o fim da tela: quem rola é a página de dentro.
  useLayoutEffect(() => {
    const place = () => {
      const top = (frame.current?.getBoundingClientRect().top ?? 0) + window.scrollY;
      setHeight(Math.max(420, window.innerHeight - top));
    };
    place();
    const observer = new ResizeObserver(place);
    observer.observe(document.body);
    window.addEventListener('resize', place);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', place);
    };
  }, []);

  return (
    <iframe
      ref={frame}
      title={title}
      src="one-piece.html"
      className="block w-full border-0"
      style={{ height }}
    />
  );
}

type Side = 'ficha' | 'navio' | 'anotacoes';

export function OnePieceFrame({
  sheetId,
  sheetName,
  onRename,
  portrait,
  compiled,
  values,
  derived,
  onChange,
  bonusEditor,
  notes,
  table,
  back,
  tools,
  menu,
}: {
  sheetId: string;
  sheetName: string;
  /** Sem ele (o Mestre vendo a ficha de um jogador), o nome e o retrato ficam só para ver. */
  onRename?: ((next: string) => void) | undefined;
  portrait: Portrait | undefined;
  compiled: CompiledTemplate;
  values: SheetValues;
  derived: DerivedValues;
  onChange: (fieldId: string, value: FieldValue) => void;
  bonusEditor: BonusEditor;
  notes?: ReactNode | undefined;
  /** A campanha em que o personagem joga: com ela, a ficha mostra o navio do bando. */
  table?: { campaignId: string; gmId: string; userId: string } | undefined;
  back: ReactNode;
  tools: ReactNode;
  menu: ReactNode;
}) {
  const roller = useContext(RollContext);
  const { sheets } = useServices();
  const [side, setSide] = useState<Side>('ficha');
  useBoarding({ campaignId: table?.campaignId, compiled, values, derived, name: sheetName });

  // A ficha faz as próprias contas: dos bônus do app, ela recebe só a diferença.
  const bonus = useMemo(() => {
    const plain = computeDerived(compiled, values);
    const difference: Record<string, number> = {};
    for (const [id, result] of Object.entries(derived.computed)) {
      const before = plain.computed[id];
      if (result.ok && before?.ok && result.value !== before.value) {
        difference[id] = result.value - before.value;
      }
    }
    for (const [id, result] of Object.entries(derived.resourceMax)) {
      const before = plain.resourceMax[id];
      if (result.ok && before?.ok && result.value !== before.value) {
        difference[id] = result.value - before.value;
      }
    }
    return difference;
  }, [compiled, values, derived]);

  const editable = onRename !== undefined;
  const hasShip = table !== undefined;
  const message = useMemo(
    () => ({
      op: 'ficha',
      id: sheetId,
      nome: sheetName,
      img: portrait?.src ?? '',
      valores: values,
      bonus,
      mestre: !editable,
      navio: hasShip,
    }),
    [sheetId, sheetName, portrait, values, bonus, editable, hasShip],
  );

  const sides: (readonly [Side, string])[] = [
    ['ficha', 'Ficha'],
    ...(table ? [['navio', 'Navio'] as const] : []),
    ...(notes ? [['anotacoes', 'Anotações'] as const] : []),
  ];
  return (
    <div className="op-ficha">
      <div className="op-palco">
        <div className="dark op-cores op-folha op-aberta op-quadro" data-tema="marinha">
          <SheetBar
            back={back}
            sides={sides}
            side={side}
            onSide={setSide}
            modes={[]}
            mode={undefined}
            onMode={() => undefined}
          >
            {tools}
            <BonusesButton editor={bonusEditor} />
            {menu}
          </SheetBar>
          {/* Escondida, e não desmontada: a janela que estava aberta nela continua lá. */}
          <div role="tabpanel" aria-label="Ficha" hidden={side !== 'ficha'}>
            <OnePiecePage
              title={`Ficha de ${sheetName}`}
              message={message}
              onMessage={(incoming, reply) => {
                switch (incoming.op) {
                  case 'muda':
                    for (const [id, value] of acceptedValues(compiled, incoming.valores)) {
                      onChange(id, value);
                    }
                    break;
                  case 'nome':
                    onRename?.(incoming.nome.slice(0, 100));
                    break;
                  case 'retrato': {
                    if (!editable) break;
                    const file = imageFile(incoming.img);
                    if (!file) {
                      void sheets.removePortrait(sheetId);
                      break;
                    }
                    void sheets.setPortrait(sheetId, file, PORTRAIT_LARGE_SIDE).then((result) => {
                      if (!result.ok) {
                        toast.error('Não foi possível usar a imagem', {
                          description: result.error.message,
                        });
                      }
                    });
                    break;
                  }
                  case 'rola':
                    if (!roller) {
                      reply({ op: 'rolou', id: incoming.id, rol: null });
                      break;
                    }
                    roller.roll(incoming.titulo, incoming.conta, (result) => {
                      const dice = result.terms.flatMap((term) =>
                        term.kind === 'dados'
                          ? term.results.map((die) => ({ ...die, sides: term.sides }))
                          : [],
                      );
                      reply({
                        op: 'rolou',
                        id: incoming.id,
                        rol: {
                          v: result.total,
                          l: dice.map((die) => die.value),
                          n: dice[0]?.sides ?? 0,
                          x: dice.map((die) => ({ v: die.value, fora: die.dropped })),
                        },
                      });
                    });
                    break;
                  case 'navio':
                    setSide('navio');
                    break;
                }
              }}
            />
          </div>
          {side !== 'ficha' && (
            <div role="tabpanel" className="op-corpo op-inteiro" data-lado={side}>
              {side === 'anotacoes' && <div className="op-notas">{notes}</div>}
              {side === 'navio' && table && (
                <ShipPanel
                  {...table}
                  theme="marinha"
                  roller={roller}
                  character={{
                    dexterity: computedOf(derived, 'des_mod'),
                    money: numberOf(values, 'dinheiro'),
                    onMoney: (money) => onChange('dinheiro', money),
                  }}
                />
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
