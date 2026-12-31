import type { Campaign, CompiledTemplate, SheetValues } from '@tabula/domain';
import { useLiveQuery } from 'dexie-react-hooks';
import { useMemo } from 'react';
import { toast } from 'sonner';
import { useLocation } from 'wouter';
import { useServices } from '@/app/services-context';
import { useLiveSession } from '@/components/live/use-live-session';
import { useRoller } from '@/components/live/use-roller';
import { acceptedValues, imageFile, OnePiecePage } from './OnePieceFrame';

interface Character {
  id: string;
  nome: string;
  img: string;
  valores: SheetValues;
  /** Jogando agora: as mudanças vão pela sessão. */
  live: boolean;
}

/** As ferramentas do Mestre: escudo, inimigos, encontros, frutas, geradores, méritos. */
export function OnePieceTools({
  campaign,
  compiled,
}: {
  campaign: Campaign;
  compiled: CompiledTemplate;
}) {
  const { session, sheets, sheetRepository } = useServices();
  const [, navigate] = useLocation();
  const roller = useRoller(compiled);
  const live = useLiveSession();
  const active = live.kind === 'mestre' && live.campaignId === campaign.id;
  const players = active ? live.players : undefined;
  const placed = useLiveQuery(
    async () =>
      (
        await Promise.all(
          (campaign.offers ?? []).map(({ sheetId }) => sheetRepository.get(sheetId)),
        )
      ).filter((sheet) => sheet !== undefined),
    [sheetRepository, campaign.offers],
  );
  const characters = useMemo((): Character[] => {
    const playing = (players ?? []).flatMap(({ sheetId, sheet }) =>
      sheet
        ? [
            {
              id: sheetId,
              nome: sheet.name,
              img: sheet.portrait?.src ?? '',
              valores: sheet.values,
              live: true,
            },
          ]
        : [],
    );
    const names = new Set(playing.map(({ nome }) => nome));
    return [
      ...playing,
      ...(placed ?? [])
        .filter(({ name }) => !names.has(name))
        .map((sheet) => ({
          id: sheet.id,
          nome: sheet.name,
          img: sheet.portrait?.src ?? '',
          valores: sheet.values,
          live: false,
        })),
    ];
  }, [players, placed]);
  const message = useMemo(
    () => ({ op: 'mesa', id: campaign.id, fichas: characters }),
    [campaign.id, characters],
  );
  const find = (id: string) => characters.find((character) => character.id === id);

  return (
    <OnePiecePage
      title="Ferramentas do Mestre"
      message={message}
      onMessage={(incoming, reply) => {
        switch (incoming.op) {
          case 'abre': {
            const target = find(incoming.id);
            if (!target) break;
            navigate(
              target.live
                ? `/campanhas/${campaign.id}/jogadores/${target.id}`
                : `/fichas/${target.id}`,
            );
            break;
          }
          case 'mudaDe': {
            const target = find(incoming.id);
            if (!target) break;
            void (async () => {
              for (const [field, value] of acceptedValues(compiled, incoming.valores)) {
                if (!target.live) {
                  await sheets.setValue(target.id, field, value);
                  continue;
                }
                const result = await session.setPlayerValue(campaign.id, target.id, field, value);
                if (!result.ok) throw new Error(result.error.message);
              }
            })().catch((error: unknown) => {
              toast.error('Não foi possível mudar a ficha', { description: String(error) });
            });
            break;
          }
          case 'cria':
            void (async () => {
              const { id } = await sheets.create({
                name: incoming.nome.trim().slice(0, 100) || 'NPC',
                templateId: compiled.template.id,
              });
              for (const [field, value] of acceptedValues(compiled, incoming.valores)) {
                await sheets.setValue(id, field, value);
              }
              const file = imageFile(incoming.img);
              if (file) await sheets.setPortrait(id, file);
              navigate(`/fichas/${id}`);
            })().catch((error: unknown) => {
              toast.error('Não foi possível criar a ficha', { description: String(error) });
            });
            break;
          case 'rola':
            roller.roll(incoming.titulo, incoming.conta, (result) => {
              const dice = result.terms.flatMap((term) =>
                term.kind === 'dados' ? term.results.map((die) => die.value) : [],
              );
              reply({
                op: 'rolou',
                id: incoming.id,
                rol: { v: result.total, l: dice, n: 0, x: dice.map((v) => ({ v, fora: false })) },
              });
            });
            break;
        }
      }}
    />
  );
}
