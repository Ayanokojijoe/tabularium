# Ficha de One Piece

A ficha própria do sistema `one-piece-op-rpg-fan` e as ferramentas do Mestre. Projeto de fã, com as
regras do OP RPG 1.4 resumidas em outras palavras; o livro continua necessário.

Ela roda numa página própria (`apps/web/one-piece.html`), dentro de um `iframe` da mesma origem,
porque tem o CSS dela inteiro (temas, modelos de folha) e não pode mexer no do app.

- `src/tabularium.tsx`: a entrada. Recebe os valores, devolve só o que mudou e pede as rolagens.
- `src/troca.ts`: a tradução entre a ficha e os campos do sistema.
- `apps/web/src/components/sheet/one-piece/OnePieceFrame.tsx`: o outro lado das mensagens.

## Onde ficam os dados

O campo `folha` (lista) guarda a ficha em partes, um item por assunto, para duas pessoas mexerem em
assuntos diferentes sem se atrapalhar. O que já tinha campo no sistema (PV, PE, PU, nível,
habilidades, ataques…) continua escrito nele. Se um desses muda por fora (o dano do combate, o
descanso), vale o que está no campo. Uma ficha sem `folha` é lida dos campos antigos.

A imagem da fruta, a do fundo e a mesa do Mestre ficam só no aparelho.
