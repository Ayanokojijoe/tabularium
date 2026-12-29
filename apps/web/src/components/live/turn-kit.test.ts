import { FRESH_TURN } from '@tabula/domain';
import { expect, it } from 'vitest';
import { VACUO_TEMPLATE_ID } from '@/components/sheet/vacuo/rules';
import { strikeWith, turnKitOf } from './turn-kit';

const attack = { id: 'a', name: 'Garra', roll: '6dBase', notes: '' };

it('no Alien, atacar gasta só a ação lenta, e fora da vez não gasta nada', () => {
  const alien = turnKitOf(VACUO_TEMPLATE_ID);
  if (!alien) throw new Error('Sem ações');
  const strike = strikeWith(alien, attack, '6dBase', FRESH_TURN, true);
  expect(strike.roll).toBe('6dBase');
  expect(strike.spend(strike.spend(FRESH_TURN))).toMatchObject({ spent: [0] });
  const late = strikeWith(alien, attack, '6dBase', FRESH_TURN, false);
  expect(late.spend(FRESH_TURN)).toEqual(FRESH_TURN);
});
