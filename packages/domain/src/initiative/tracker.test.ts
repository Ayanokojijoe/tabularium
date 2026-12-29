import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import {
  addCombatant,
  changeTurn,
  combatantEffects,
  followSheets,
  nextTurn,
  passTurn,
  previousTurn,
  publicView,
  PublicTrackerSchema,
  removeCombatant,
  setCombatantEffects,
  EFFECT_LIMIT,
  startCombat,
  TrackerSchema,
  turnOf,
  turnOrder,
  updateCombatant,
  type Combatant,
  type Tracker,
} from './tracker';
import { FRESH_TURN, spendActions, toggleAction } from './turn';

const npc = (id: string, initiative: number, hidden = false): Combatant => ({
  id,
  name: id,
  initiative,
  kind: 'npc',
  hidden,
});

/** Ana (15), Bia (10) e um goblin (12): ordem Ana, goblin, Bia. */
function table(): Tracker {
  let tracker = startCombat([
    { id: 'ana', name: 'Ana', userId: 'u-ana' },
    { id: 'bia', name: 'Bia', userId: 'u-bia' },
  ]);
  tracker = updateCombatant(tracker, 'ana', { initiative: 15 });
  tracker = updateCombatant(tracker, 'bia', { initiative: 10 });
  return addCombatant(tracker, npc('goblin', 12));
}

const ids = (tracker: Tracker) => turnOrder(tracker.combatants).map((c) => c.id);

describe('ordem de turno', () => {
  it('começa preparando, com os jogadores e iniciativa zero', () => {
    const tracker = startCombat([{ id: 'ana', name: 'Ana', userId: 'u-ana' }]);
    expect(tracker).toMatchObject({ phase: 'preparando', round: 1, activeId: null });
    expect(tracker.combatants[0]).toMatchObject({ kind: 'jogador', initiative: 0, hidden: false });
  });

  it('ordena pela iniciativa; empate fica na ordem de entrada', () => {
    expect(ids(table())).toEqual(['ana', 'goblin', 'bia']);
    const tie = addCombatant(table(), npc('orc', 12));
    expect(ids(tie)).toEqual(['ana', 'goblin', 'orc', 'bia']);
  });

  it('passa a vez e conta as rodadas', () => {
    let tracker = nextTurn(table());
    expect(tracker).toMatchObject({ phase: 'combate', round: 1, activeId: 'ana' });
    tracker = nextTurn(nextTurn(tracker));
    expect(tracker.activeId).toBe('bia');
    tracker = nextTurn(tracker);
    expect(tracker).toMatchObject({ round: 2, activeId: 'ana' });
  });

  it('volta a vez, inclusive para a rodada anterior, mas não antes do início', () => {
    const start = nextTurn(table());
    expect(previousTurn(start)).toEqual(start);
    const round2 = nextTurn(nextTurn(nextTurn(start)));
    expect(previousTurn(round2)).toMatchObject({ round: 1, activeId: 'bia' });
  });

  it('remover quem está agindo passa a vez ao seguinte', () => {
    const tracker = nextTurn(table()); // vez da Ana
    expect(removeCombatant(tracker, 'ana')).toMatchObject({ activeId: 'goblin', round: 1 });
    // O último da rodada sai: a rodada seguinte começa.
    const last = nextTurn(nextTurn(tracker)); // vez da Bia
    expect(removeCombatant(last, 'bia')).toMatchObject({ activeId: 'ana', round: 2 });
  });

  it('sem ninguém, volta à preparação', () => {
    let tracker = nextTurn(addCombatant(startCombat([]), npc('goblin', 5)));
    tracker = removeCombatant(tracker, 'goblin');
    expect(tracker).toMatchObject({ phase: 'preparando', round: 1, activeId: null });
    expect(nextTurn(tracker)).toEqual(tracker);
  });

  it('não aceita participante repetido nem passa do limite', () => {
    const tracker = table();
    expect(addCombatant(tracker, npc('ana', 1))).toBe(tracker);
    let full = startCombat([]);
    for (let i = 0; i < 50; i++) full = addCombatant(full, npc(`n${i}`, i));
    expect(full.combatants).toHaveLength(40);
  });
});

describe('o que os jogadores veem', () => {
  it('ocultos não aparecem; na vez de um oculto, ninguém está ativo', () => {
    let tracker = addCombatant(table(), npc('emboscada', 20, true));
    expect(publicView(tracker).combatants.map((c) => c.id)).toEqual(['ana', 'bia', 'goblin']);
    tracker = nextTurn(tracker); // a emboscada (20) age primeiro
    expect(tracker.activeId).toBe('emboscada');
    expect(publicView(tracker)).toMatchObject({ phase: 'combate', activeId: null });
    expect(JSON.stringify(publicView(tracker))).not.toContain('emboscada');
    expect(publicView(nextTurn(tracker)).activeId).toBe('ana');
  });

  it('o formato público não tem o campo `hidden` e passa no schema', () => {
    const view = publicView(nextTurn(table()));
    expect(view.combatants.every((c) => !('hidden' in c))).toBe(true);
    expect(PublicTrackerSchema.safeParse(view).success).toBe(true);
  });

  it('o schema recusa vez de quem não está no combate e IDs repetidos', () => {
    const view = publicView(table());
    expect(PublicTrackerSchema.safeParse({ ...view, activeId: 'fantasma' }).success).toBe(false);
    const dup = { ...view, combatants: [...view.combatants, view.combatants[0]] };
    expect(PublicTrackerSchema.safeParse(dup).success).toBe(false);
  });
});

describe('condições no combate', () => {
  it('limpa espaços, tira as repetidas (sem ligar para acento) e some quando vazia', () => {
    let tracker = setCombatantEffects(table(), 'goblin', [' Caído ', 'caido', 'Envenenado', '']);
    expect(tracker.combatants.find((c) => c.id === 'goblin')?.effects).toEqual([
      'Caído',
      'Envenenado',
    ]);
    tracker = setCombatantEffects(tracker, 'goblin', []);
    expect(tracker.combatants.find((c) => c.id === 'goblin')).not.toHaveProperty('effects');
  });

  it('respeita o limite e passa no schema', () => {
    const many = Array.from({ length: EFFECT_LIMIT + 5 }, (_, i) => `Efeito ${i}`);
    const tracker = setCombatantEffects(table(), 'ana', many);
    expect(tracker.combatants.find((c) => c.id === 'ana')?.effects).toHaveLength(EFFECT_LIMIT);
    expect(TrackerSchema.safeParse(tracker).success).toBe(true);
  });

  it('os jogadores veem as condições (de jogadores e de criaturas)', () => {
    const tracker = setCombatantEffects(table(), 'goblin', ['Amedrontado']);
    const goblin = publicView(tracker).combatants.find((c) => c.id === 'goblin');
    expect(goblin?.effects).toEqual(['Amedrontado']);
    expect(PublicTrackerSchema.safeParse(publicView(tracker)).success).toBe(true);
  });
});

describe('condições com duração', () => {
  const effectsOf = (tracker: Tracker, id: string) => {
    const combatant = tracker.combatants.find((c) => c.id === id);
    return combatant ? combatantEffects(tracker, combatant) : [];
  };

  it('quem ainda não agiu fica com a condição na própria vez e ela some depois', () => {
    // Rodada 1, vez de Ana; o goblin age em seguida.
    let tracker = nextTurn(table());
    tracker = setCombatantEffects(tracker, 'goblin', [{ name: 'Atordoado', rounds: 1 }, 'Caído']);
    expect(effectsOf(tracker, 'goblin')).toEqual([
      { name: 'Atordoado', rounds: 1 },
      { name: 'Caído' },
    ]);
    tracker = nextTurn(tracker); // vez do goblin: ainda atordoado
    expect(effectsOf(tracker, 'goblin').map((e) => e.name)).toContain('Atordoado');
    tracker = nextTurn(tracker); // vez de Bia: acabou
    expect(effectsOf(tracker, 'goblin')).toEqual([{ name: 'Caído' }]);
    expect(publicView(tracker).combatants.find((c) => c.id === 'goblin')?.effects).toEqual([
      'Caído',
    ]);
    // Voltar a vez traz a condição de volta.
    tracker = previousTurn(tracker);
    expect(effectsOf(tracker, 'goblin')).toContainEqual({ name: 'Atordoado', rounds: 1 });
  });

  it('quem já agiu fica com a condição até a próxima vez', () => {
    let tracker = nextTurn(nextTurn(table())); // vez do goblin; Ana já agiu
    tracker = setCombatantEffects(tracker, 'ana', [{ name: 'Envenenado', rounds: 2 }]);
    expect(effectsOf(tracker, 'ana')).toEqual([{ name: 'Envenenado', rounds: 2 }]);
    tracker = nextTurn(nextTurn(tracker)); // rodada 2, vez de Ana
    expect(effectsOf(tracker, 'ana')).toEqual([{ name: 'Envenenado', rounds: 2 }]);
    tracker = nextTurn(tracker);
    expect(effectsOf(tracker, 'ana')).toEqual([{ name: 'Envenenado', rounds: 1 }]);
    tracker = nextTurn(nextTurn(nextTurn(tracker))); // rodada 3, depois da vez de Ana
    expect(effectsOf(tracker, 'ana')).toEqual([]);
  });

  it('remarcar com o que vale agora não muda a duração; os jogadores veem as rodadas', () => {
    let tracker = nextTurn(table());
    tracker = setCombatantEffects(tracker, 'bia', [{ name: 'Abençoado', rounds: 10 }]);
    const before = tracker.combatants.find((c) => c.id === 'bia')?.effectUntil;
    tracker = setCombatantEffects(tracker, 'bia', [...effectsOf(tracker, 'bia'), 'Caído']);
    expect(tracker.combatants.find((c) => c.id === 'bia')?.effectUntil).toEqual(before);
    const bia = publicView(tracker).combatants.find((c) => c.id === 'bia');
    expect(bia).toMatchObject({ effects: ['Abençoado', 'Caído'], effectRounds: { Abençoado: 10 } });
    expect(bia).not.toHaveProperty('effectUntil');
    expect(TrackerSchema.safeParse(tracker).success).toBe(true);
    expect(PublicTrackerSchema.safeParse(publicView(tracker)).success).toBe(true);
  });
});

describe('propriedade: qualquer sequência de operações mantém a ordem válida', () => {
  const operation = fc.oneof(
    fc.record({
      op: fc.constant('add' as const),
      id: fc.constantFrom('a', 'b', 'c', 'd', 'e'),
      ini: fc.integer({ min: -5, max: 25 }),
      hidden: fc.boolean(),
    }),
    fc.record({
      op: fc.constant('remove' as const),
      id: fc.constantFrom('a', 'b', 'c', 'd', 'e', 'ana'),
    }),
    fc.record({
      op: fc.constant('set' as const),
      id: fc.constantFrom('a', 'b', 'ana'),
      ini: fc.integer({ min: -5, max: 25 }),
    }),
    fc.record({ op: fc.constantFrom('next' as const, 'previous' as const) }),
  );

  it('schemas válidos, rodada nunca diminui abaixo de 1, ativo sempre presente', () => {
    fc.assert(
      fc.property(fc.array(operation, { maxLength: 60 }), (operations) => {
        let tracker = startCombat([{ id: 'ana', name: 'Ana', userId: 'u-ana' }]);
        for (const step of operations) {
          if (step.op === 'add')
            tracker = addCombatant(tracker, npc(step.id, step.ini, step.hidden));
          else if (step.op === 'remove') tracker = removeCombatant(tracker, step.id);
          else if (step.op === 'set')
            tracker = updateCombatant(tracker, step.id, { initiative: step.ini });
          else if (step.op === 'next') tracker = nextTurn(tracker);
          else tracker = previousTurn(tracker);

          expect(TrackerSchema.safeParse(tracker).success).toBe(true);
          expect(PublicTrackerSchema.safeParse(publicView(tracker)).success).toBe(true);
          if (tracker.phase === 'combate') expect(tracker.activeId).not.toBeNull();
        }
      }),
    );
  });
});

describe('troca de ficha no combate', () => {
  it('a ficha nova fica no lugar da anterior, com a iniciativa e a vez', () => {
    const fighting = nextTurn(table());
    expect(fighting.activeId).toBe('ana');
    const next = followSheets(fighting, [
      { id: 'nico', name: 'Nico', userId: 'u-ana' },
      { id: 'bia', name: 'Bia', userId: 'u-bia' },
    ]);
    expect(ids(next)).toEqual(['nico', 'goblin', 'bia']);
    expect(next.activeId).toBe('nico');
    expect(next.combatants[0]).toMatchObject({ name: 'Nico', initiative: 15, userId: 'u-ana' });
  });

  it('se a nova já estava no combate, sai só a anterior', () => {
    const both = addCombatant(nextTurn(table()), {
      ...npc('nico', 3),
      kind: 'jogador',
      userId: 'u-ana',
    });
    const next = followSheets(both, [{ id: 'nico', name: 'Nico', userId: 'u-ana' }]);
    expect(ids(next)).toEqual(['goblin', 'bia', 'nico']);
    expect(TrackerSchema.safeParse(next).success).toBe(true);
  });

  it('sem troca, o combate é o mesmo; quem está fora não entra', () => {
    const tracker = table();
    const players = [
      { id: 'ana', name: 'Outro nome', userId: 'u-ana' },
      { id: 'caio', name: 'Caio', userId: 'u-caio' },
    ];
    expect(followSheets(tracker, players)).toBe(tracker);
  });
});

describe('ações do turno', () => {
  const of = (tracker: Tracker, id: string) => {
    const one = tracker.combatants.find((c) => c.id === id);
    if (!one) throw new Error(id);
    return turnOf(tracker, one);
  };
  const spend = (tracker: Tracker, id: string, count: number) =>
    changeTurn(tracker, id, (turn) => spendActions(turn, count, 3));

  it('gasta as primeiras livres, sem passar do total, e devolve uma a uma', () => {
    const turn = spendActions(toggleAction(FRESH_TURN, 0), 1, 3);
    expect(turn.spent).toEqual([0, 1]);
    expect(spendActions(turn, 5, 3).spent).toEqual([0, 1, 2]);
    expect(toggleAction(turn, 0).spent).toEqual([1]);
  });

  it('duram até o próximo turno da pessoa, e voltar a vez traz de volta', () => {
    let tracker = spend(nextTurn(table()), 'ana', 2);
    tracker = nextTurn(tracker);
    // A reação gasta na vez do goblin entra na conta do mesmo turno.
    tracker = changeTurn(tracker, 'ana', (turn) => ({ ...turn, reaction: true }));
    tracker = nextTurn(tracker);
    expect(of(tracker, 'ana')).toMatchObject({ spent: [0, 1], reaction: true });
    tracker = nextTurn(tracker);
    expect(tracker).toMatchObject({ round: 2, activeId: 'ana' });
    expect(of(tracker, 'ana')).toEqual(FRESH_TURN);
    expect(of(previousTurn(tracker), 'ana').spent).toEqual([0, 1]);
  });

  it('a reação gasta antes do primeiro turno volta quando ele começa', () => {
    let tracker = nextTurn(table());
    tracker = changeTurn(tracker, 'bia', (turn) => ({ ...turn, reaction: true }));
    expect(of(tracker, 'bia').reaction).toBe(true);
    expect(of(nextTurn(nextTurn(tracker)), 'bia').reaction).toBe(false);
  });

  it('um combate que recomeça não herda o que foi gasto', () => {
    const tracker = spend(nextTurn(table()), 'ana', 3);
    const again = nextTurn({ ...tracker, phase: 'preparando', round: 1, activeId: null });
    expect(of(again, 'ana')).toEqual(FRESH_TURN);
  });

  it('só quem está na vez termina a vez, e uma vez só', () => {
    const tracker = nextTurn(table());
    expect(passTurn(tracker, 'bia', 1)).toBe(tracker);
    expect(passTurn(tracker, 'ana', 2)).toBe(tracker);
    const next = passTurn(tracker, 'ana', 1);
    expect(next.activeId).toBe('goblin');
    expect(passTurn(next, 'ana', 1)).toBe(next);
  });

  it('a mesa vê as ações dos jogadores, e não as das criaturas', () => {
    const tracker = spend(spend(nextTurn(table()), 'ana', 1), 'goblin', 1);
    const view = PublicTrackerSchema.parse(publicView(tracker));
    expect(view.combatants.find((c) => c.id === 'ana')?.turn).toMatchObject({ spent: [0] });
    expect(view.combatants.find((c) => c.id === 'goblin')).not.toHaveProperty('turn');
  });
});
