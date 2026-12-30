import { createContext, useContext } from 'react';

/** Rola os dados de uma criatura: o que é ("Garras, dano") e a expressão. */
export type RollDice = (what: string, dice: string) => void;
export const DiceContext = createContext<RollDice>(() => undefined);
export const useDice = () => useContext(DiceContext);
