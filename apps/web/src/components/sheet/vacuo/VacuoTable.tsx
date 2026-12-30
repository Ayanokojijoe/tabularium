import {
  computeDerived,
  dismissMate,
  type Campaign,
  type CompiledTemplate,
  type FieldValue,
} from '@tabula/domain';
import type { HostPlayer } from '@tabula/sync';
import { PaletteIcon } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { Link } from 'wouter';
import { useServices } from '@/app/services-context';
import { useLiveSession } from '@/components/live/use-live-session';
import { drawInitiative, secretTest } from './crew-scene';
import { GameMasterDetector } from './Detector';
import { lookOf, type Look } from './look';
import { Cells, Panel } from './parts';
import {
  currentOf,
  isSynthetic,
  maxLifeOf,
  skillName,
  stressOf,
  textOf,
  type SkillId,
} from './rules';
import { ShipDeck } from './ShipDeck';
import { useCrewShip } from './use-crew-ship';
import { AppearanceDialog, Shell } from './VacuoDialogs';

type Part = 'nave' | 'detector' | 'cena';
type Seated = HostPlayer & { sheet: NonNullable<HostPlayer['sheet']> };
const PARTS: readonly (readonly [Part, string])[] = [
  ['nave', 'Nave'],
  ['detector', 'Detector'],
  ['cena', 'Tripulação'],
];
const SECRET: readonly SkillId[] = ['observacao', 'resistencia', 'mobilidade', 'sobrevivencia'];
const newId = () => crypto.randomUUID();

/** A Mesa do Mestre do Vácuo na campanha: a nave de todos, o detector e a tripulação. */
export function VacuoTable({
  campaign,
  compiled,
}: {
  campaign: Campaign;
  compiled: CompiledTemplate;
}) {
  const ship = useCrewShip(campaign.id, compiled);
  const [part, setPart] = useState<Part>('nave');
  const [painting, setPainting] = useState(false);
  const [notice, setNotice] = useState<{ label: string; text: string } | null>(null);
  if (!ship.ready) return null;
  const theme = lookOf(ship.values);
  return (
    <div className="vc-ficha">
      <div className="vc-palco">
        <div {...theme} className="dark vc-cores vc-folha">
          <div className="vc-corpo">
            <nav className="vc-botoes vc-partes" aria-label="Mesa do Mestre">
              {PARTS.map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  className="vc-bt"
                  aria-current={part === id ? 'true' : undefined}
                  onClick={() => setPart(id)}
                >
                  {label}
                </button>
              ))}
              <button type="button" className="vc-bt" onClick={() => setPainting(true)}>
                <PaletteIcon aria-hidden /> Aparência
              </button>
            </nav>
            {part === 'nave' && (
              <ShipDeck
                theme={theme}
                compiled={compiled}
                values={ship.values}
                crew={ship.crew}
                canShape
                onChange={ship.onChange}
                onMoveCrew={ship.moveCrew}
                newItemId={newId}
                say={(label, text) => setNotice({ label, text })}
              />
            )}
            {part === 'detector' && (
              <GameMasterDetector values={ship.values} newId={newId} apply={ship.apply} />
            )}
            {part === 'cena' && <Scene campaign={campaign} compiled={compiled} crew={ship.crew} />}
          </div>
        </div>
      </div>
      {painting && (
        <AppearanceDialog
          theme={theme}
          values={ship.values}
          compiled={compiled}
          onChange={ship.onChange}
          onClose={() => setPainting(false)}
        />
      )}
      {notice && <Notice theme={theme} {...notice} onClose={() => setNotice(null)} />}
    </div>
  );
}

function Notice({
  theme,
  label,
  text,
  onClose,
}: {
  theme: Look;
  label: string;
  text: string;
  onClose: () => void;
}) {
  return (
    <Shell theme={theme} title={label} onClose={onClose}>
      <p>{text}</p>
      <button type="button" className="vc-bt vc-forte vc-largo" onClick={onClose}>
        Certo
      </button>
    </Shell>
  );
}

/** Os sinais vitais de todos, o teste secreto, o susto e a iniciativa. */
function Scene({
  campaign,
  compiled,
  crew,
}: {
  campaign: Campaign;
  compiled: CompiledTemplate;
  crew: readonly { id: string; name: string }[];
}) {
  const { session, ship } = useServices();
  const live = useLiveSession();
  const [results, setResults] = useState<{ id: string; text: string }[]>([]);
  if (live.kind !== 'mestre' || live.campaignId !== campaign.id) {
    return (
      <Panel title="Tripulação">
        <p className="vc-mudo">Inicie a sessão para ver os sinais vitais de todos aqui.</p>
      </Panel>
    );
  }
  const players = live.players.filter((player): player is Seated => player.sheet !== null);
  const away = crew.filter(({ id }) => !live.players.some(({ userId }) => userId === id));
  const set = (player: Seated, fieldId: string, value: FieldValue) =>
    void session
      .setPlayerValue(campaign.id, player.sheetId, fieldId, value)
      .then((result) => !result.ok && toast.error(result.error.message));
  const setCurrent = (player: Seated, fieldId: string, current: number) =>
    set(player, fieldId, {
      ...(player.sheet.values[fieldId] as { current: number } | undefined),
      current,
    });
  return (
    <div className="vc-cena">
      <Panel
        title="Sinais vitais"
        actions={
          <button
            type="button"
            className="vc-bt vc-curto"
            disabled={players.length === 0}
            onClick={() => {
              for (const player of players) {
                const { values } = player.sheet;
                if (!isSynthetic(values))
                  setCurrent(player, 'estresse', Math.min(10, stressOf(values) + 1));
              }
            }}
          >
            Algo horrível: Estresse +1 em todos
          </button>
        }
      >
        {players.length === 0 && <p className="vc-mudo">Ninguém entrou com ficha ainda.</p>}
        {players.map((player) => {
          const { values, bonuses, name } = player.sheet;
          const life = currentOf(values, 'vida');
          const panic = textOf(values, 'panico');
          return (
            <article key={player.sheetId} className="vc-tripulante" data-caido={life <= 0}>
              <header>
                <b>{name}</b>
                <small className="vc-mudo">
                  {player.displayName}
                  {!player.online && ', offline'}
                </small>
                <Link
                  className="vc-link"
                  href={`/campanhas/${campaign.id}/jogadores/${player.sheetId}`}
                >
                  Abrir ficha
                </Link>
              </header>
              <span className="vc-rotulo">Vida {life}</span>
              <Cells
                label={`Vida de ${name}`}
                kind="vida"
                value={life}
                max={maxLifeOf(computeDerived(compiled, values, bonuses))}
                onChange={(value) => setCurrent(player, 'vida', value)}
              />
              {isSynthetic(values) ? (
                <p className="vc-mudo">Sintético: sem Estresse.</p>
              ) : (
                <>
                  <span className="vc-rotulo">Estresse {stressOf(values)}</span>
                  <Cells
                    label={`Estresse de ${name}`}
                    kind="estresse"
                    value={stressOf(values)}
                    max={10}
                    onChange={(value) => setCurrent(player, 'estresse', value)}
                  />
                </>
              )}
              {panic && <p className="vc-alerta">Em pânico: {panic}</p>}
            </article>
          );
        })}
      </Panel>
      <div>
        <Panel title="Teste secreto">
          <p className="vc-mudo">Rola por toda a tripulação. O resultado aparece só aqui.</p>
          <div className="vc-botoes">
            {SECRET.map((skill) => (
              <button
                key={skill}
                type="button"
                className="vc-bt vc-curto"
                disabled={players.length === 0}
                onClick={() =>
                  setResults(
                    players.map(({ sheetId, sheet }) => {
                      const { successes, panic } = secretTest(
                        compiled,
                        sheet.values,
                        sheet.bonuses,
                        skill,
                        Math.random,
                      );
                      return {
                        id: sheetId,
                        text: `${sheet.name}, ${skillName(skill)}: ${successes} ${
                          successes === 1 ? 'sucesso' : 'sucessos'
                        }${panic ? ', e pede teste de pânico' : ''}.`,
                      };
                    }),
                  )
                }
              >
                {skillName(skill)}
              </button>
            ))}
          </div>
          <div role="status">
            {results.map(({ id, text }) => (
              <p key={id}>{text}</p>
            ))}
          </div>
        </Panel>
        <Panel title="Iniciativa">
          <p className="vc-mudo">
            Uma carta de 1 a 10 para cada um, criaturas também. No Combate, a carta 1 aparece como
            10, porque a mesa mostra primeiro o maior número.
          </p>
          <button
            type="button"
            className="vc-bt vc-forte vc-largo"
            disabled={players.length === 0 && !live.initiative}
            onClick={() => {
              const result = session.updateInitiative(campaign.id, (tracker) =>
                drawInitiative(
                  tracker,
                  players.map(({ sheetId, userId, sheet }) => ({
                    id: sheetId,
                    name: sheet.name,
                    userId,
                  })),
                  Math.random,
                ),
              );
              if (result.ok) toast.success('Iniciativa tirada. A ordem está no Combate.');
              else toast.error(result.error.message);
            }}
          >
            Tirar iniciativa
          </button>
        </Panel>
        {away.length > 0 && (
          <Panel title="Fora da mesa">
            <p className="vc-mudo">Já subiram na nave, mas não estão na mesa.</p>
            {away.map(({ id, name }) => (
              <div key={id} className="vc-regra">
                <b>{name}</b>
                <button
                  type="button"
                  className="vc-bt vc-curto"
                  aria-label={`Tirar ${name} da nave`}
                  onClick={() =>
                    void ship.change(campaign.id, (current, actor) =>
                      dismissMate(current, actor, id),
                    )
                  }
                >
                  Tirar da nave
                </button>
              </div>
            ))}
          </Panel>
        )}
      </div>
    </div>
  );
}
