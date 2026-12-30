/* Os desenhos, pelo nome. */
const FIGURAS = import.meta.glob<string>('./figuras/*.webp', {
  eager: true,
  import: 'default',
  query: '?url',
});

export const figura = (nome: string) => FIGURAS[`./figuras/${nome}.webp`] ?? '';
/** O desenho de um item: do catálogo, ou a foto que a pessoa pôs. */
export const figuraDoItem = (img: string) => (img.startsWith('data:') ? img : figura(img));
