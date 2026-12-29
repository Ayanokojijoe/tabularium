import { startCombat } from '@tabula/domain';
import { describe, expect, it } from 'vitest';
import { drawInitiative } from './crew-scene';
import { lookOf, tintOf } from './look';
import { planOf, SHIP_SHAPES, shapeOf, wrapLabel } from './ship-plan';

describe('planta da nave', () => {
  it('tem um lugar para cada compartimento, todos dentro do desenho e sem se cobrir', () => {
    for (const [shape] of SHIP_SHAPES) {
      for (const count of [0, 1, 5, 8, 9, 16, 24]) {
        const plan = planOf(shape, count);
        expect(plan.rooms).toHaveLength(count);
        const all = [plan.engine, plan.bridge, ...plan.rooms];
        for (const { x, y } of all) {
          expect(x > 0 && x < plan.width && y > 0 && y < plan.height).toBe(true);
        }
        expect(new Set(all.map(({ x, y }) => `${x},${y}`)).size).toBe(all.length);
      }
    }
  });

  it('segue a classe da nave até alguém escolher outro desenho', () => {
    expect(shapeOf({})).toBe('cargueiro');
    expect(shapeOf({ nave_modelo: 'Módulo de pouso', nave_planta: 'modelo' })).toBe('modulo');
    expect(shapeOf({ nave_modelo: 'Módulo de pouso', nave_planta: 'estacao' })).toBe('estacao');
  });

  it('quebra o nome em até três linhas', () => {
    expect(wrapLabel('Dormitório da tripulação', 140, 15)).toEqual(['Dormitório da', 'tripulação']);
    expect(wrapLabel('a b c', 10, 15)).toEqual(['a b c']);
    expect(wrapLabel('Um nome comprido demais para caber aqui', 70, 15)).toHaveLength(3);
  });
});

describe('aparência', () => {
  it('a cor escolhida dá o tom da folha; sem ela, vale o lugar', () => {
    expect(tintOf('#ff0000')).toEqual({ hue: 0, saturation: 100 });
    expect(tintOf('#0000ff')?.hue).toBe(240);
    expect(tintOf('verde')).toBeNull();
    expect(lookOf({ tema: 'prisao' })).toMatchObject({ 'data-tema': 'prisao', style: {} });
    expect(lookOf({ cor: '#7cc9ff' }).style).toHaveProperty('--h');
  });
});

describe('iniciativa', () => {
  const players = ['a', 'b', 'c'].map((id) => ({ id, name: id, userId: id }));

  it('dá uma carta diferente a cada um e chama quem chegou depois', () => {
    const tracker = drawInitiative(startCombat(players.slice(0, 2)), players, Math.random);
    const cards = tracker.combatants.map(({ initiative }) => initiative);
    expect(new Set(cards).size).toBe(3);
    expect(cards.every((card) => card >= 1 && card <= 10)).toBe(true);
  });
});
