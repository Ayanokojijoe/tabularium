/* Os desenhos, pelo nome. */
const FIGURAS = import.meta.glob<string>('./figuras/*.webp', {
  eager: true,
  import: 'default',
  query: '?url',
});

export const figura = (nome: string) => FIGURAS[`./figuras/${nome}.webp`] ?? '';
/** A figura de corpo inteiro de um Papel. Todas olham para a direita. */
export const arteDoPapel = (papel: string) => figura(`arte_${papel}`);
/** O desenho de um item: do catálogo, ou a foto que a pessoa pôs. */
export const figuraDoItem = (img: string) => (img.startsWith('data:') ? img : figura(img));
