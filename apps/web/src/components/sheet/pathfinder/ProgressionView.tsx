import type { ListItem, SheetValues } from '@tabula/domain';
import { useState } from 'react';
import { formatNumber } from '../format';
import {
  featSlots,
  featStep,
  givenSkills,
  guideOf,
  lineageOf,
  picksOf,
  pickBoosts,
  poolsAt,
  raisesAt,
  restartBoosts,
  skillChoices,
  stepsOf,
  trainedPicks,
  withGuide,
  type Guide,
  type Pool,
  type Step,
} from './guide';
import { Icon, type IconName } from './icons';
import { Section, Slot } from './parts';
import {
  attributeName,
  ATTRIBUTES,
  classOf,
  findAncestry,
  findBackground,
  itemNumber,
  itemText,
  levelGains,
  levelOf,
  listOf,
  numberOf,
  RANK_NAMES,
  rankOf,
  skillCap,
  skillName,
  SKILLS,
  textOf,
  type Changes,
  type FeatKind,
} from './rules';

export type Choice = 'ancestralidade' | 'heranca' | 'antecedente' | 'classe' | 'caminho';
export interface FeatSlot {
  kind: FeatKind;
  level: number;
  /** O talento que já está no lugar. */
  item: ListItem | null;
}

/** Os talentos de um nível nos lugares deles; os que sobram vêm no fim. */
function placeFeats(values: SheetValues, guide: Guide, level: number) {
  const left = listOf(values, 'talentos').filter((item) => itemNumber(item, 'nivel') === level);
  const take = (kind: string) => {
    const index = left.findIndex((item) => itemText(item, 'tipo') === kind);
    return index < 0 ? null : (left.splice(index, 1)[0] ?? null);
  };
  const slots: FeatSlot[] = featSlots(values, guide, level).map((kind) => ({
    kind,
    level,
    item: take(kind),
  }));
  return { slots, others: left };
}
const FEAT_ICONS: Record<string, IconName> = {
  ancestralidade: 'ancestralidade',
  classe: 'classe',
  pericia: 'pericia',
  geral: 'geral',
  formacao: 'antecedente',
};

function BoostRow({
  values,
  guide,
  pool,
  onPick,
}: {
  values: SheetValues;
  guide: Guide;
  pool: Pool;
  onPick: (changes: Changes) => void;
}) {
  const picked = picksOf(guide, pool);
  const full = picked.length >= pool.count;
  return (
    <div className="bp">
      <span>
        {pool.label}
        <small className={full ? undefined : 'miss'}>
          {picked.length} de {pool.count}
        </small>
      </span>
      <div role="group" aria-label={pool.label}>
        {ATTRIBUTES.filter(({ id }) => pool.options.includes(id)).map(({ id, name, short }) => {
          const on = picked.includes(id);
          return (
            <button
              key={id}
              type="button"
              aria-pressed={on}
              aria-label={name}
              disabled={!on && full && pool.count > 1}
              onClick={() =>
                onPick(
                  pickBoosts(
                    values,
                    pool,
                    on
                      ? picked.filter((one) => one !== id)
                      : pool.count === 1
                        ? [id]
                        : [...picked, id],
                  ),
                )
              }
            >
              {short}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/** A área que monta o personagem: o próximo passo em cima, e todas as escolhas nível por nível. */
export function ProgressionView({
  values,
  saves,
  apply,
  onChoose,
  onFeat,
  onEditFeat,
  onLevel,
  onOpen,
}: {
  values: SheetValues;
  /** O sistema da mesa tem onde guardar as escolhas (versão 1.12 em diante). */
  saves: boolean;
  apply: (changes: Changes) => void;
  onChoose: (what: Choice) => void;
  onFeat: (slot: FeatSlot) => void;
  onEditFeat: (item: ListItem | null, level: number) => void;
  onLevel: (level: number) => void;
  onOpen: (tab: 'grimorio' | 'equipamento') => void;
}) {
  const guide = guideOf(values);
  const level = levelOf(values);
  const entry = classOf(values);
  const [plan, setPlan] = useState(false);
  const [toggled, setToggled] = useState<Record<number, boolean>>({});
  const steps = stepsOf(values, guide).filter(
    ({ id }) => saves || !['atributos', 'pericias', 'pericia'].includes(id),
  );
  const pending = steps.filter(({ done }) => !done);
  const [next, ...later] = pending;
  const change = (next_: Guide) => apply(withGuide(values, {}, next_));

  const go = (step: Step) => {
    switch (step.id) {
      case 'magias':
        return onOpen('grimorio');
      case 'equipamento':
        return onOpen('equipamento');
      case 'talento':
        return step.feat && onFeat({ kind: step.feat, level: step.level, item: null });
      case 'atributos':
      case 'pericias':
      case 'pericia': {
        setToggled((now) => ({ ...now, [step.level]: true }));
        requestAnimationFrame(() =>
          document
            .getElementById(`pf-${step.id}-${step.level}`)
            ?.scrollIntoView({ block: 'center', behavior: 'smooth' }),
        );
        return;
      }
      default:
        onChoose(step.id);
    }
  };
  const nameOf = (step: Step) =>
    step.level > 1 ? `${step.label}, nível ${step.level}` : step.label;

  const ancestry = findAncestry(textOf(values, 'ancestralidade'));
  const background = findBackground(textOf(values, 'formacao'));
  const lineage = lineageOf(values, guide);

  const renderLevel = (at: number) => {
    const future = at > level;
    const missing = pending.filter(
      (step) => step.level === at && step.id !== 'magias' && step.id !== 'equipamento',
    );
    const open = toggled[at] ?? (missing.length > 0 || at === level);
    const gains = levelGains(entry, at);
    const pools = saves ? poolsAt(values, guide, at) : [];
    const { slots, others } = placeFeats(values, guide, at);
    const given = givenSkills(values);
    const trained = trainedPicks(values, guide);
    const choices = skillChoices(values, guide);
    const raise = guide.raises[at] ?? '';
    return (
      <section key={at} className={`plv${future ? ' fut' : ''}`} aria-label={`Nível ${at}`}>
        <button
          type="button"
          className="plh"
          aria-expanded={open}
          onClick={() => setToggled({ ...toggled, [at]: !open })}
        >
          <b>Nível {at}</b>
          {future ? (
            <span className="mut">planejado</span>
          ) : missing.length > 0 ? (
            <span className="miss">falta escolher {missing.length}</span>
          ) : (
            <span className="mut">completo</span>
          )}
          <Icon name={open ? 'fechar' : 'abrir'} size={16} />
        </button>
        {open && (
          <div className="plb">
            {pools.length > 0 && (
              <div id={`pf-atributos-${at}`}>
                <h3 className="h3">Atributos</h3>
                {at === 1 && lineage && lineage.aumentos.length > 0 && (
                  <div className="bp">
                    <span>
                      {lineage.nome} já dá {lineage.aumentos.map(attributeName).join(' e ')}
                      {lineage.falha.length > 0 &&
                        `, e tira ${lineage.falha.map(attributeName).join(' e ')}`}
                    </span>
                  </div>
                )}
                {pools.map((pool) => (
                  <BoostRow
                    key={pool.key}
                    values={values}
                    guide={guide}
                    pool={pool}
                    onPick={apply}
                  />
                ))}
                {at === 1 && ancestry && ancestry.aumentos.length > 0 && (
                  <label className="ckl">
                    <input
                      type="checkbox"
                      checked={guide.twoFree}
                      onChange={(event) =>
                        change({
                          ...guide,
                          twoFree: event.target.checked,
                          boosts: { ...guide.boosts, '1a': [] },
                        })
                      }
                    />
                    Trocar os aumentos da ancestralidade por dois livres
                  </label>
                )}
                <div className="abn">
                  {ATTRIBUTES.map(({ id, short }) => (
                    <span key={id}>
                      {short} <b>{formatNumber(numberOf(values, id), true)}</b>
                    </span>
                  ))}
                </div>
              </div>
            )}
            {at === 1 && saves && guide.from === 0 && entry && (
              <div id="pf-pericias-1">
                <h3 className="h3">
                  Perícias treinadas
                  <small className={trained.length < choices ? 'miss' : undefined}>
                    {trained.length} de {choices}
                  </small>
                </h3>
                <div className="chips">
                  {SKILLS.map(({ id, name }) => {
                    const fixed = given.includes(id);
                    const on = fixed || trained.includes(id);
                    return (
                      <button
                        key={id}
                        type="button"
                        aria-pressed={on}
                        disabled={fixed || (!on && trained.length >= choices)}
                        title={fixed ? 'Vem da classe ou do antecedente' : undefined}
                        onClick={() =>
                          change({
                            ...guide,
                            trained: on ? trained.filter((one) => one !== id) : [...trained, id],
                          })
                        }
                      >
                        {name}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
            {saves && raisesAt(values, guide, at) && (
              <div className="bp" id={`pf-pericia-${at}`}>
                <span>
                  Aumento de perícia
                  {!raise && !future && <small className="miss">falta escolher</small>}
                </span>
                <select
                  aria-label={`Aumento de perícia do nível ${at}`}
                  value={raise}
                  onChange={(event) => {
                    const { [at]: _old, ...raises } = guide.raises;
                    const id = event.target.value;
                    change({ ...guide, raises: id ? { ...raises, [at]: id } : raises });
                  }}
                >
                  <option value="">Escolha a perícia</option>
                  {SKILLS.filter(({ id }) => id === raise || rankOf(values, id) < skillCap(at)).map(
                    ({ id, name }) => (
                      <option key={id} value={id}>
                        {name},{' '}
                        {id === raise ? 'subiu aqui' : RANK_NAMES[rankOf(values, id)].toLowerCase()}
                      </option>
                    ),
                  )}
                </select>
              </div>
            )}
            {(slots.length > 0 || others.length > 0) && (
              <div className="grade2">
                {slots.map((slot, index) => (
                  <Slot
                    key={`${slot.kind}:${index}`}
                    icon={FEAT_ICONS[slot.kind] ?? 'geral'}
                    label={featStep(slot.kind)}
                    value={slot.item ? itemText(slot.item, 'nome') : ''}
                    text={slot.item ? itemText(slot.item, 'descricao') : undefined}
                    onClick={() => onFeat(slot)}
                  />
                ))}
                {others.map((item) => (
                  <Slot
                    key={item.id}
                    icon={FEAT_ICONS[itemText(item, 'tipo')] ?? 'geral'}
                    label={itemText(item, 'tipo') === 'formacao' ? 'Do antecedente' : 'A mais'}
                    value={itemText(item, 'nome')}
                    text={itemText(item, 'descricao')}
                    onClick={() => onEditFeat(item, at)}
                  />
                ))}
              </div>
            )}
            {(gains.features.length > 0 || gains.proficiencies.length > 0 || gains.slots) && (
              <div>
                <h3 className="h3">Você ganha</h3>
                {[
                  ...gains.features,
                  ...gains.proficiencies,
                  ...(gains.slots ? ['Mais espaços de magia'] : []),
                ].map((text) => (
                  <p key={text} className="gfp">
                    {text}
                  </p>
                ))}
              </div>
            )}
          </div>
        )}
      </section>
    );
  };

  const last = plan ? Math.min(20, level + 5) : level;
  return (
    <div className="pilha">
      <section className="guide" aria-label="Próximo passo">
        <div className="gb">
          <i
            style={{
              width: `${steps.length > 0 ? ((steps.length - pending.length) / steps.length) * 100 : 0}%`,
            }}
          />
        </div>
        <div className="gn">
          {next ? (
            <>
              <div>
                <h2 className="h2">{nameOf(next)}</h2>
                <p className="mut">{next.help}</p>
              </div>
              <button type="button" className="btn main" onClick={() => go(next)}>
                Escolher
              </button>
            </>
          ) : (
            <div>
              <h2 className="h2">Tudo escolhido</h2>
              <p className="mut">O personagem está pronto para o nível {level}.</p>
            </div>
          )}
        </div>
        {later.length > 0 && (
          <div className="gl">
            <span className="mut">Depois:</span>
            {later.slice(0, 5).map((step, index) => (
              <button
                key={`${step.id}:${step.level}:${index}`}
                type="button"
                onClick={() => go(step)}
              >
                {nameOf(step)}
              </button>
            ))}
            {later.length > 5 && <span className="mut">e mais {later.length - 5}</span>}
          </div>
        )}
      </section>

      <Section title="Quem ele é">
        <div className="grade2">
          <Slot
            icon="ancestralidade"
            label="Ancestralidade"
            value={textOf(values, 'ancestralidade')}
            text={
              ancestry &&
              `${ancestry.pv} PV, ${formatNumber(ancestry.deslocamento)} m, ${ancestry.sentidos.toLowerCase()}`
            }
            onClick={() => onChoose('ancestralidade')}
          />
          <Slot
            icon="ancestralidade"
            label="Herança"
            value={textOf(values, 'heranca')}
            onClick={() => onChoose('heranca')}
          />
          <Slot
            icon="antecedente"
            label="Antecedente"
            value={textOf(values, 'formacao')}
            text={
              background &&
              `${skillName(background.pericia)}, ${background.saber}, ${background.talento}`
            }
            onClick={() => onChoose('antecedente')}
          />
          <Slot
            icon="classe"
            label="Classe"
            value={textOf(values, 'classe')}
            text={
              entry &&
              `${entry.pv} PV por nível, atributo-chave ${entry.chave.map(attributeName).join(' ou ')}`
            }
            onClick={() => onChoose('classe')}
          />
          {(entry?.subclasse || textOf(values, 'subclasse')) && (
            <Slot
              icon="classe"
              label={entry?.subclasse?.rotulo ?? 'Caminho da classe'}
              value={textOf(values, 'subclasse')}
              onClick={() => onChoose('caminho')}
            />
          )}
        </div>
      </Section>

      {!saves && (
        <p className="mut">
          Atributos e perícias nível por nível pedem o sistema Pathfinder 1.12 ou mais novo. Até
          atualizar, mude-os na aba Personagem.
        </p>
      )}
      {saves && guide.from > 0 && (
        <p className="mut">
          Os atributos e as perícias até o nível {guide.from} foram postos à mão.{' '}
          <button type="button" className="lnk" onClick={() => apply(restartBoosts(values))}>
            Distribuir de novo por aqui
          </button>
        </p>
      )}

      <div className="h2row">
        <h2 className="h2">Níveis</h2>
        <label className="ckl">
          <input
            type="checkbox"
            checked={plan}
            onChange={(event) => setPlan(event.target.checked)}
          />
          Planejar os próximos
        </label>
        {saves && (
          <label className="ckl">
            <input
              type="checkbox"
              checked={guide.archetype}
              onChange={(event) => change({ ...guide, archetype: event.target.checked })}
            />
            Regra de arquétipo livre
          </label>
        )}
        <button type="button" className="lnk" onClick={() => onEditFeat(null, level)}>
          Escrever talento
        </button>
      </div>
      {Array.from({ length: last }, (_, index) => renderLevel(index + 1))}
      <div className="linha">
        {level < 20 && (
          <button type="button" className="btn" onClick={() => onLevel(level + 1)}>
            Subir para o nível {level + 1}
          </button>
        )}
        {level > 1 && (
          <button type="button" className="lnk" onClick={() => onLevel(level - 1)}>
            Voltar para o nível {level - 1}
          </button>
        )}
      </div>
    </div>
  );
}
