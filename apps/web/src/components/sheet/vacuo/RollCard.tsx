import { XIcon } from 'lucide-react';
import type { CSSProperties } from 'react';
import { STUNTS, type PanicResult } from './catalog';
import { causesPanic, panicFails, successesOf, type PoolDie, type SkillId } from './rules';

export interface TestResult {
  kind: 'teste';
  label: string;
  skill: SkillId | null;
  dice: PoolDie[];
  /** Quantas vezes já foi forçado. */
  pushed: number;
  /** Sucessos comprados com pontos de história. */
  story: number;
  damage?: number | undefined;
  weaponId?: string | undefined;
  panic?: { total: number; result: PanicResult } | undefined;
}
export type Shown =
  | TestResult
  | { kind: 'panico'; total: number; result: PanicResult }
  | { kind: 'aviso'; label: string; text: string };

const plural = (count: number, one: string, many: string) => `${count} ${count === 1 ? one : many}`;

function Panic({ total, result }: { total: number; result: PanicResult }) {
  return (
    <div className="vc-panico" data-grave={total >= 7}>
      <b>{result.name}</b> <span>Total {total}.</span> {result.text} {result.others}
      {panicFails(total) && <p className="vc-alerta">A ação falha.</p>}
      {total >= 13 && <p className="vc-alerta">Risco de trauma. Veja no fim da sessão.</p>}
    </div>
  );
}

/** O resultado do último teste, com o que ainda dá para fazer com ele. */
export function RollCard({
  shown,
  canPush,
  storyPoints,
  onPush,
  onStory,
  onPanic,
  onClose,
}: {
  shown: Shown;
  canPush: boolean;
  storyPoints: number;
  onPush: () => void;
  onStory: () => void;
  onPanic: () => void;
  onClose: () => void;
}) {
  const close = (
    <button type="button" className="vc-icone" aria-label="Fechar resultado" onClick={onClose}>
      <XIcon aria-hidden />
    </button>
  );
  if (shown.kind !== 'teste') {
    return (
      <div className="vc-resultado" role="status">
        <div className="vc-resultado-topo">
          <b>{shown.kind === 'panico' ? 'Teste de pânico' : shown.label}</b>
          {close}
        </div>
        {shown.kind === 'panico' ? <Panic {...shown} /> : <p>{shown.text}</p>}
      </div>
    );
  }
  const successes = successesOf(shown.dice) + shown.story;
  const failed = shown.panic !== undefined && panicFails(shown.panic.total);
  const works = successes > 0 && !failed;
  const stunts = successes - 1;
  const panic = causesPanic(shown.dice) && !shown.panic;
  return (
    <div className="vc-resultado" role="status" data-resultado={works ? 'sucesso' : 'falha'}>
      <div className="vc-resultado-topo">
        <b>{shown.label}</b>
        <span className="vc-sucessos">{plural(successes, 'sucesso', 'sucessos')}</span>
        {close}
      </div>
      <div className="vc-dados">
        {shown.dice.map((die, index) => (
          <i
            key={`${shown.pushed}-${index}`}
            role="img"
            aria-label={`${die.stress ? 'Dado de Estresse' : 'Dado'}: ${die.face}`}
            data-estresse={die.stress}
            data-face={die.face === 6 ? 'seis' : die.stress && die.face === 1 ? 'um' : undefined}
            style={{ '--i': index } as CSSProperties}
          >
            {die.face}
          </i>
        ))}
      </div>
      {works && shown.damage !== undefined && (
        <p>
          <b>{shown.damage} de dano</b>
          {stunts > 0 && `, ou até ${shown.damage + stunts} usando as façanhas nisso`}.
        </p>
      )}
      {works && stunts > 0 && shown.skill && (
        <p className="vc-mudo">
          <b>{plural(stunts, 'façanha', 'façanhas')}:</b> {STUNTS[shown.skill].join('; ')}.
        </p>
      )}
      {panic && (
        <p className="vc-alerta">
          Saiu 1 no Estresse.{shown.weaponId ? ' A arma esvaziou.' : ''} Faça o teste de pânico.
        </p>
      )}
      {shown.panic && <Panic {...shown.panic} />}
      <div className="vc-botoes">
        {panic && (
          <button type="button" className="vc-bt vc-forte" onClick={onPanic}>
            Teste de pânico
          </button>
        )}
        {canPush && (
          <button type="button" className="vc-bt" onClick={onPush}>
            Forçar, Estresse +1
          </button>
        )}
        {storyPoints > 0 && !failed && (
          <button type="button" className="vc-bt" onClick={onStory}>
            Ponto de história, +1 sucesso
          </button>
        )}
      </div>
    </div>
  );
}
