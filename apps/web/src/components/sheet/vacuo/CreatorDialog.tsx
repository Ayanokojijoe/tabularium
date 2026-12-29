import type { DerivedValues, SheetValues } from '@tabula/domain';
import { useState, type ReactNode } from 'react';
import { CAREERS } from './catalog';
import type { Look } from './look';
import { Stepper, TextLine } from './parts';
import {
  ATTRIBUTE_POINTS,
  attributeLimit,
  attributeName,
  ATTRIBUTES,
  careerGear,
  careerOf,
  currentOf,
  drawAttributes,
  drawCharacter,
  drawIdentity,
  drawName,
  drawSkills,
  hasTalent,
  isSynthetic,
  itemText,
  listOf,
  maxLifeOf,
  numberOf,
  SKILL_POINTS,
  skillLimit,
  skillName,
  SKILLS,
  talentItem,
  talentText,
  textOf,
  type AttributeId,
  type Changes,
} from './rules';
import { Option, Shell } from './VacuoDialogs';

const STEPS = ['Carreira', 'Atributos', 'Perícias', 'Talento', 'Meta', 'Equipamento', 'Quem é'];

/** Quantos pontos faltam ou passaram. */
function Points({ left }: { left: number }) {
  if (left === 0) return <b>Certo.</b>;
  return <span className="vc-alerta">{left > 0 ? `Faltam ${left}.` : `Passou ${-left}.`}</span>;
}

/** A criação do personagem em sete passos. Cada escolha já vale na ficha. */
export function CreatorDialog({
  theme,
  name,
  values,
  derived,
  newId,
  apply,
  onRename,
  onClose,
}: {
  theme: Look;
  name: string;
  values: SheetValues;
  derived: DerivedValues;
  newId: () => string;
  apply: (changes: Changes) => void;
  onRename: ((name: string) => void) | undefined;
  onClose: () => void;
}) {
  const [step, setStep] = useState(0);
  const career = careerOf(values);
  const synthetic = isSynthetic(values);
  const chosen = [textOf(values, 'sint_a') || 'for', textOf(values, 'sint_b') || 'agi'];
  const attributesLeft =
    ATTRIBUTE_POINTS - ATTRIBUTES.reduce((sum, [id]) => sum + numberOf(values, id, 3), 0);
  const skillsLeft = SKILL_POINTS - SKILLS.reduce((sum, [id]) => sum + numberOf(values, id), 0);
  const text = (id: string, label: string, rows?: number) => (
    <TextLine
      key={id}
      label={label}
      value={textOf(values, id)}
      {...(rows && { rows })}
      onChange={(value) => apply({ [id]: value })}
    />
  );
  const pickAttribute = (id: AttributeId) => {
    if (!chosen.includes(id)) apply({ sint_a: chosen[1] ?? 'agi', sint_b: id });
  };

  const steps: (() => ReactNode)[] = [
    () => (
      <>
        <div className="vc-opcoes">
          {CAREERS.map((option) => (
            <Option
              key={option.name}
              title={option.name}
              text={`${option.summary} ${attributeName(option.attribute)}. ${option.skills.map(skillName).join(', ')}.`}
              selected={career?.name === option.name}
              onClick={() => apply({ carreira: option.name })}
            />
          ))}
        </div>
        <Option
          title="É sintético"
          text="+3 em dois atributos. Sem Estresse, sem pânico, sem forçar teste. Combine com o Mestre, talvez em segredo."
          selected={synthetic}
          onClick={() => apply({ sintetico: !synthetic })}
        />
        {synthetic && (
          <div className="vc-botoes" role="group" aria-label="Mais 3 em">
            {ATTRIBUTES.map(([id, label]) => (
              <button
                key={id}
                type="button"
                className="vc-bt"
                aria-pressed={chosen.includes(id)}
                onClick={() => pickAttribute(id)}
              >
                {label}
              </button>
            ))}
          </div>
        )}
      </>
    ),
    () => (
      <>
        <div className="vc-regra">
          <p role="status">
            {ATTRIBUTE_POINTS} pontos, de 2 a 4 em cada
            {career && `, até 5 em ${attributeName(career.attribute)}`}.{' '}
            <Points left={attributesLeft} />
          </p>
          <button
            type="button"
            className="vc-bt"
            onClick={() => apply(drawAttributes(career, Math.random))}
          >
            Sortear
          </button>
        </div>
        <div className="vc-dupla">
          {ATTRIBUTES.map(([id, label, hint]) => (
            <Stepper
              key={id}
              label={label}
              hint={hint}
              value={numberOf(values, id, 3)}
              min={2}
              max={attributeLimit(career, id)}
              onChange={(value) => apply({ [id]: value })}
            />
          ))}
        </div>
      </>
    ),
    () => (
      <>
        <div className="vc-regra">
          <p role="status">
            {SKILL_POINTS} pontos. Até 3 nas da carreira e 1 nas outras.{' '}
            <Points left={skillsLeft} />
          </p>
          <button
            type="button"
            className="vc-bt"
            onClick={() => apply(drawSkills(career, Math.random))}
          >
            Sortear
          </button>
        </div>
        <div className="vc-dupla">
          {SKILLS.map(([id, label]) => (
            <Stepper
              key={id}
              label={career?.skills.includes(id) ? `${label} ★` : label}
              value={numberOf(values, id)}
              max={skillLimit(career, id)}
              onChange={(value) => apply({ [id]: value })}
            />
          ))}
        </div>
      </>
    ),
    () =>
      career ? (
        <>
          <p>Um dos três da carreira.</p>
          {career.talents.map((talent) => (
            <Option
              key={talent}
              title={talent}
              text={talentText(talent)}
              selected={hasTalent(values, talent)}
              onClick={() =>
                apply({
                  talentos: [
                    { id: newId(), values: talentItem(talent) },
                    ...listOf(values, 'talentos').filter(
                      (item) => !career.talents.includes(itemText(item, 'nome')),
                    ),
                  ],
                })
              }
            />
          ))}
        </>
      ) : (
        <p className="vc-alerta">Escolha a carreira antes.</p>
      ),
    () => (
      <>
        {career?.goals.map((goal) => (
          <Option
            key={goal}
            title={goal}
            selected={textOf(values, 'meta') === goal}
            onClick={() => apply({ meta: goal })}
          />
        ))}
        {text('meta', 'Meta pessoal, em segredo', 2)}
        <div className="vc-dupla">
          {text('camarada', 'Camarada')}
          {text('rival', 'Rival')}
        </div>
      </>
    ),
    () => (
      <>
        <button
          type="button"
          className="vc-bt vc-forte vc-largo"
          disabled={!career}
          onClick={() => career && apply(careerGear(values, career, newId, Math.random))}
        >
          Pegar o equipamento da carreira
        </button>
        {career ? (
          <p className="vc-mudo">
            {career.gear.join(', ')}. No livro você escolhe parte disso: na ficha, tire o que não
            usar.
          </p>
        ) : (
          <p className="vc-alerta">Escolha a carreira antes.</p>
        )}
        <p>
          Na ficha:{' '}
          {[...listOf(values, 'armas'), ...listOf(values, 'equipamento')]
            .map((item) => itemText(item, 'nome'))
            .join(', ') || 'nada ainda'}
          .
        </p>
      </>
    ),
    () => (
      <>
        <div className="vc-dupla">
          {onRename && (
            <TextLine
              label="Nome"
              value={name}
              onChange={(next) => next.trim() && onRename(next)}
            />
          )}
          {text('origem', 'De onde veio')}
          {text('aparencia', 'Aparência')}
          {text('personalidade', 'Personalidade')}
          {text('especial', 'Item especial')}
        </div>
        <div className="vc-botoes">
          <button
            type="button"
            className="vc-bt"
            onClick={() => apply(drawIdentity(values, Math.random))}
          >
            Sortear o que falta
          </button>
          {onRename && (
            <button type="button" className="vc-bt" onClick={() => onRename(drawName(Math.random))}>
              Sortear nome
            </button>
          )}
        </div>
      </>
    ),
  ];

  const finish = () => {
    apply({ vida: { current: Math.max(currentOf(values, 'vida'), maxLifeOf(derived)) } });
    onClose();
  };
  return (
    <Shell theme={theme} title="Criar personagem" wide onClose={onClose}>
      <nav className="vc-botoes" aria-label="Passos">
        {STEPS.map((label, index) => (
          <button
            key={label}
            type="button"
            className="vc-bt vc-curto"
            aria-current={index === step ? 'step' : undefined}
            onClick={() => setStep(index)}
          >
            {index + 1}. {label}
          </button>
        ))}
      </nav>
      {steps[step]?.()}
      <div className="vc-botoes vc-rodape">
        {step > 0 ? (
          <button type="button" className="vc-bt" onClick={() => setStep(step - 1)}>
            Voltar
          </button>
        ) : (
          <button
            type="button"
            className="vc-bt"
            onClick={() => {
              apply(drawCharacter(values, newId, Math.random));
              onClose();
            }}
          >
            Sortear tudo
          </button>
        )}
        <button
          type="button"
          className="vc-bt vc-forte"
          onClick={() => (step < STEPS.length - 1 ? setStep(step + 1) : finish())}
        >
          {step < STEPS.length - 1 ? 'Continuar' : 'Abrir a ficha'}
        </button>
      </div>
    </Shell>
  );
}
