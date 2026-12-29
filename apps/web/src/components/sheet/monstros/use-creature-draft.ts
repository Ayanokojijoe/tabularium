import {
  CreatureSchema,
  creatureProblems,
  type Creature,
  type SystemTemplate,
} from '@tabula/domain';
import { useEffect, useRef, useState } from 'react';
import { useServices } from '@/app/services-context';

/** Um passo do Desfazer. `key` junta as letras de um mesmo campo num passo só; vazio não junta. */
interface Step {
  creature: Creature;
  key: string;
}

/** Uma criatura da campanha em edição: grava sozinha e desfaz. */
export function useCreatureDraft(
  campaignId: string,
  start: Creature,
  template: SystemTemplate | undefined,
) {
  const { campaigns } = useServices();
  const [creature, setCreature] = useState(start);
  const [steps, setSteps] = useState<Step[]>([]);
  const [error, setError] = useState<string | null>(null);
  /** O que ainda não foi gravado; também sai quando a tela fecha. */
  const pending = useRef<Creature | null>(null);
  const queue = useRef(Promise.resolve());
  const problemOf = (one: Creature) =>
    CreatureSchema.safeParse(one).error?.issues[0]?.message ??
    creatureProblems(one, template?.checkDice, template?.dice)[0]?.message ??
    null;
  const save = (portrait?: File) => {
    const one = pending.current;
    if (!one) return queue.current;
    pending.current = null;
    queue.current = queue.current.then(async () => {
      const result = await campaigns.saveCreature(campaignId, one, portrait);
      setError(result.ok ? null : result.error.message);
      if (result.ok && portrait) {
        const hash = result.value.portrait;
        setCreature((now) => (hash ? { ...now, portrait: hash } : now));
      }
    });
    return queue.current;
  };
  const latest = useRef(save);
  useEffect(() => {
    latest.current = save;
  });
  useEffect(() => {
    const timer = setTimeout(() => void latest.current(), 500);
    return () => clearTimeout(timer);
  }, [creature]);
  useEffect(() => () => void latest.current(), []);

  const put = (next: Creature) => {
    setCreature(next);
    const problem = problemOf(next);
    setError(problem);
    pending.current = problem ? null : next;
  };
  return {
    creature,
    error,
    save: () => save(),
    change: (next: Creature, key: string) => {
      setSteps(([last, ...rest]) =>
        last && key && last.key === key
          ? [last, ...rest]
          : [{ creature, key }, ...(last ? [last, ...rest] : [])].slice(0, 40),
      );
      put(next);
    },
    undo: steps[0]
      ? () => {
          const [last, ...rest] = steps;
          if (!last) return;
          setSteps(rest);
          const { portrait: _old, ...before } = last.creature;
          put({ ...before, ...(creature.portrait && { portrait: creature.portrait }) });
        }
      : undefined,
    /** Sem arquivo, tira a foto. */
    setPortrait: (file: File | undefined) => {
      if (file) {
        pending.current = creature;
        void save(file);
      } else {
        const { portrait: _old, ...rest } = creature;
        put(rest);
      }
    },
  };
}
