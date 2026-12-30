import type { StoryField } from './character';
import { useDnd } from './context';
import { TextInput, Section } from './parts';
import { StoryInput } from './SheetTab';

const FACTS = [
  ['jogador', 'Jogador'],
  ['alinhamento', 'Alinhamento'],
  ['idade', 'Idade'],
  ['altura', 'Altura'],
  ['peso', 'Peso'],
  ['olhos', 'Olhos'],
  ['pele', 'Pele'],
  ['cabelo', 'Cabelo'],
  ['fe', 'Fé'],
  ['campanha', 'Campanha'],
] as const;
const TEXTS: readonly (readonly [StoryField, string, number])[] = [
  ['aparencia', 'Aparência', 3],
  ['historia', 'História', 8],
  ['aliados', 'Aliados e organizações', 4],
  ['inimigos', 'Inimigos e dívidas', 3],
  ['tesouro', 'Tesouros e segredos', 3],
  ['anotacoes', 'Anotações da campanha', 10],
];

export function StoryTab() {
  const { character, update, notes } = useDnd();
  return (
    <div className="grid gap-6">
      <Section title="Quem é">
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {FACTS.map(([id, label]) => (
            <StoryInput key={id} id={id} label={label} />
          ))}
        </div>
      </Section>
      <div className="grid items-start gap-6 lg:grid-cols-2">
        {TEXTS.map(([id, title, rows]) => (
          <Section key={id} title={title}>
            <TextInput
              area
              rows={rows}
              aria-label={title}
              value={character.story[id]}
              onChange={(value) =>
                update(`campo ${id}`, (now) => {
                  now.story[id] = value;
                })
              }
            />
          </Section>
        ))}
      </div>
      {notes && <Section title="Diário">{notes}</Section>}
    </div>
  );
}
