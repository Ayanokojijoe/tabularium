import type { ComponentProps } from 'react';
import { OnePieceFrame } from './OnePieceFrame';
import { OnePieceSheet } from './OnePieceSheet';

/** O campo em que a ficha nova se guarda; chegou na versão 1.1.0 do sistema. */
export const WHOLE_SHEET_FIELD = 'folha';

/** A ficha nova, ou a primeira para quem ainda está com a versão 1.0.0 do sistema. */
export function OnePiece(props: ComponentProps<typeof OnePieceSheet>) {
  if (!props.compiled.fieldsById.has(WHOLE_SHEET_FIELD)) return <OnePieceSheet {...props} />;
  const { newItemId: _unused, ...rest } = props;
  return <OnePieceFrame {...rest} />;
}
