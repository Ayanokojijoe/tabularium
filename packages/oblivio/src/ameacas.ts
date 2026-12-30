/*
 * As Ameaças de exemplo. São ideias da ficha, com nomes e números próprios: não são as do livro.
 */
import type { AcaoDaAmeaca, Ameaca, Zona } from './tipos';

export const TIPOS_DE_AMEACA = [
  'Bicho',
  'Gente',
  'Morto',
  'Aparição',
  'Coisa',
  'Escuridão',
] as const;
export const GRAUS = [1, 2, 3, 4, 5, 6] as const;
/** A cor de cada Grau, do mais fraco ao pior. */
export const COR_DO_GRAU = [
  '#8a9b6a',
  '#c9b25a',
  '#d9812f',
  '#d4342a',
  '#a8326e',
  '#7b46d1',
] as const;

/** Números para começar uma Ameaça de cada Grau. */
export const BASE_DO_GRAU: readonly {
  lim: number;
  prot: number;
  vel: number;
  atributo: number;
  d: string;
  dif: Zona;
}[] = [
  { lim: 6, prot: 2, vel: 2, atributo: 2, d: '1d4', dif: 'normal' },
  { lim: 12, prot: 3, vel: 2, atributo: 3, d: '1d6', dif: 'normal' },
  { lim: 20, prot: 4, vel: 3, atributo: 4, d: '1d8+2', dif: 'normal' },
  { lim: 32, prot: 6, vel: 3, atributo: 6, d: '2d6+3', dif: 'aumentada' },
  { lim: 48, prot: 8, vel: 4, atributo: 7, d: '2d8+4', dif: 'aumentada' },
  { lim: 70, prot: 10, vel: 4, atributo: 9, d: '2d10+6', dif: 'aumentada' },
];

const acao = (n: string, d: string, al: string, te: string, x: string): AcaoDaAmeaca => ({
  n,
  t: 'Ação',
  d,
  al,
  te,
  x,
});
const reacao = (n: string, x: string, d = '', al = '', te = ''): AcaoDaAmeaca => ({
  n,
  t: 'Reação',
  d,
  al,
  te,
  x,
});
const passiva = (n: string, x: string): AcaoDaAmeaca => ({
  n,
  t: 'Passiva',
  d: '',
  al: '',
  te: '',
  x,
});

type Cinco = readonly [
  carne: number,
  forca: number,
  fuga: number,
  determinacao: number,
  mente: number,
];
const ameaca = (
  n: string,
  g: number,
  tp: (typeof TIPOS_DE_AMEACA)[number],
  ic: string,
  x: string,
  [carne, forca, fuga, determinacao, mente]: Cinco,
  esp: string[],
  ac: AcaoDaAmeaca[],
  muda: Partial<Ameaca> = {},
): Ameaca => {
  const { lim, prot, vel, dif } = BASE_DO_GRAU[g - 1];
  return {
    id: `x-${n
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z]+/g, '-')}`,
    n,
    g,
    tp,
    ic,
    x,
    a: { carne, forca, fuga, determinacao, mente },
    lim,
    prot,
    vel,
    pa: 5,
    dif,
    esp,
    ac,
    ...muda,
  };
};

export const AMEACAS: readonly Ameaca[] = [
  ameaca(
    'Rato Cego',
    1,
    'Bicho',
    'rato',
    'Gordo, pelado e sem olhos. Acha a comida pelo som da respiração.',
    [1, 1, 4, 1, 0],
    ['Rastro'],
    [
      acao(
        'Morder o calcanhar',
        '1d4',
        '1',
        'Reflexos',
        'Se acertar uma perna, a Persona fica com Lentidão até o fim da rodada.',
      ),
      passiva('Só ouve', 'Quem fica parado e calado não pode ser alvo dele.'),
    ],
    { lim: 4, prot: 1, vel: 3 },
  ),
  ameaca(
    'Cão Magro',
    1,
    'Bicho',
    'lobo',
    'As costelas aparecem. Anda atrás do grupo por dias, esperando alguém cair.',
    [2, 3, 4, 2, 1],
    ['Rastro', 'Reflexos'],
    [
      acao('Agarrar e puxar', '1d6', '1', 'Reflexos', 'Se falhar, o alvo é puxado 1 Casa.'),
      passiva('Cheiro de fraqueza', 'Causa +2 PE em quem está com Ferida.'),
    ],
    { vel: 4 },
  ),
  ameaca(
    'Saqueador',
    1,
    'Gente',
    'gangue',
    'Alguém que já perdeu tudo e agora tira dos outros.',
    [2, 3, 3, 1, 2],
    ['Engenhosidade'],
    [
      acao('Pancada', '1d4+1', '1', 'Reflexos', 'Com o que tiver na mão.'),
      acao(
        'Tomar da mão',
        '',
        '1',
        'Engenhosidade',
        'Se falhar, a Persona perde um item Carregado. Ele fica com o Saqueador.',
      ),
      passiva('Medo de morrer', 'Com metade do limite de Estresse, tenta fugir.'),
    ],
    { lim: 8 },
  ),
  ameaca(
    'Mão Perdida',
    1,
    'Coisa',
    'corpo',
    'Uma mão que ainda se lembra do dono. Vem em bando.',
    [1, 4, 3, 1, 0],
    ['Esforço'],
    [
      acao(
        'Apertar',
        '1d4',
        '1',
        'Esforço',
        'Se falhar, a Persona fica Sem Fôlego enquanto a mão estiver nela.',
      ),
    ],
    { lim: 3, prot: 1 },
  ),
  ameaca(
    'Moscaria',
    2,
    'Bicho',
    'enxame',
    'Uma nuvem de moscas gordas, com zumbido de reza.',
    [2, 1, 5, 2, 0],
    ['Reflexos'],
    [
      acao(
        'Entrar na boca',
        '1d4',
        '1',
        'Esforço',
        'Pega todos da mesma Casa. Quem falha fica com Náusea.',
      ),
      passiva('Sem corpo', 'Arma corpo a corpo causa só metade do PE. Fogo causa o dobro.'),
    ],
    { prot: 1, vel: 4 },
  ),
  ameaca(
    'Enforcado',
    2,
    'Morto',
    'corpo',
    'Continua pendurado. A corda não está presa a nada.',
    [3, 4, 2, 3, 1],
    ['Esforço'],
    [
      acao(
        'Laçar',
        '1d6',
        '3',
        'Reflexos',
        'Se falhar, a Persona é puxada até ele e fica Sem Fôlego.',
      ),
      passiva('Fora do chão', 'Não fica No Chão, e nada no piso o afeta.'),
    ],
  ),
  ameaca(
    'Penitente',
    2,
    'Gente',
    'cult',
    'Pede desculpa a cada golpe. Não para de golpear.',
    [3, 3, 3, 5, 2],
    ['Místico', 'Duelo'],
    [
      acao('Açoite', '1d6+1', '2', 'Reflexos', 'O Penitente sofre 1 PE e causa +1.'),
      acao(
        'Confissão',
        '',
        '3',
        'Emocional',
        'Se falhar, a Persona conta um segredo em voz alta e fica com Pavor.',
      ),
    ],
  ),
  ameaca(
    'Boneca de Osso',
    2,
    'Coisa',
    'esq',
    'Pequena, costurada com cabelo. Aparece sempre do lado de quem dorme.',
    [2, 2, 6, 3, 3],
    ['Engenhosidade'],
    [
      acao('Agulha', '1d4', '1', 'Reflexos', 'Causa Ferida.'),
      reacao(
        'Trocar de lugar',
        'Quando seria atingida, troca de Casa com uma Persona até distância 2 que falhar em Reflexos.',
        '',
        '2',
        'Reflexos',
      ),
    ],
    { lim: 9, prot: 4 },
  ),
  ameaca(
    'Guarda Oco',
    3,
    'Coisa',
    'sold',
    'Uma armadura de pé. Dentro dela só tem vento.',
    [6, 5, 2, 5, 1],
    ['Duelo'],
    [
      acao(
        'Golpe pesado',
        '1d8+3',
        '2',
        'Reflexos',
        'Se falhar por Falha Extrema, a Persona fica No Chão.',
      ),
      reacao('Erguer o escudo', 'Uma vez por rodada, recupera 2 de Proteção.'),
      passiva('Vazio', 'Não sofre Náusea, Fome nem Ferida.'),
    ],
    { prot: 6, vel: 2 },
  ),
  ameaca(
    'Carrasco',
    3,
    'Gente',
    'machado',
    'Um capuz, um machado e uma lista de nomes. Alguém do grupo está nela.',
    [6, 7, 3, 4, 2],
    ['Duelo', 'Esforço'],
    [
      acao(
        'Machado',
        '2d6+2',
        '1',
        'Reflexos',
        'Numa Falha Extrema, a região atingida também sofre Guilhotina.',
      ),
      acao('Apontar o próximo', '', '5', 'Emocional', 'Se falhar, a Persona recebe Jura de Morte.'),
    ],
  ),
  ameaca(
    'Viúva do Poço',
    3,
    'Aparição',
    'yurei',
    'Sobe devagar, com a água. Pergunta pelo marido.',
    [3, 4, 4, 7, 4],
    ['Emocional', 'Místico'],
    [
      acao('Abraço gelado', '1d8+2', '1', 'Esforço', 'Se falhar, a Persona fica com Lentidão.'),
      acao('Chamar pelo nome', '', '4', 'Emocional', 'Quem falha anda até ela no próximo turno.'),
      passiva('Só na água', 'Fora da água, a Proteção dela cai pela metade.'),
    ],
  ),
  ameaca(
    'Javali Costurado',
    3,
    'Bicho',
    'boi',
    'Três bichos numa pele só. Todos com fome.',
    [7, 7, 4, 3, 0],
    ['Esforço'],
    [
      acao(
        'Investida',
        '1d10+2',
        '1',
        'Reflexos',
        'Anda até 3 Casas em linha antes. Se falhar, a Persona fica No Chão.',
      ),
      passiva('Costura aberta', 'Ao zerar a Proteção dele, quem estiver adjacente sofre 1d4 PE.'),
    ],
    { lim: 26 },
  ),
  ameaca(
    'Sineiro',
    4,
    'Morto',
    'cult',
    'Toca um sino sem som. Quem ouve já está perto demais.',
    [5, 6, 3, 8, 6],
    ['Místico', 'Rastro'],
    [
      acao('Badalada', '2d6', 'todos', 'Emocional', 'Quem falha fica com Pavor.'),
      acao('Martelo do sino', '2d6+3', '2', 'Reflexos', 'Se falhar, a Persona fica Sem Reação.'),
      acao('Chamar os mortos', '', '', '', 'Uma vez por Cena: chegam 1d4 Ameaças de Grau 1.'),
    ],
  ),
  ameaca(
    'Mãe de Cera',
    4,
    'Coisa',
    'mum',
    'Derrete e se refaz. Os rostos na barriga ainda piscam.',
    [8, 5, 2, 7, 4],
    ['Esforço', 'Social'],
    [
      acao('Derramar', '2d6+2', '2', 'Reflexos', 'Se falhar, a Persona fica Pegando Fogo.'),
      acao(
        'Moldar',
        '',
        '1',
        'Esforço',
        'Cobre uma região: ela não pode ser arriscada até alguém gastar 2PA para quebrar a cera.',
      ),
      passiva('Refazer', 'No começo do turno, recupera 1d6 de Estresse, se não estiver na água.'),
    ],
    { lim: 38, prot: 5, vel: 2 },
  ),
  ameaca(
    'Caçador de Lanterna',
    4,
    'Gente',
    'agente',
    'A luz dele não ilumina. Ela marca.',
    [5, 5, 7, 6, 6],
    ['Rastro', 'Duelo', 'Mundo'],
    [
      acao(
        'Tiro na luz',
        '2d6+3',
        '5',
        'Reflexos',
        'Contra alvo marcado, o teste tem Dificuldade Aumentada.',
      ),
      acao(
        'Marcar com a lanterna',
        '',
        '5',
        'Rastro',
        'Se falhar, a Persona fica marcada até o fim da Cena e não consegue se esconder.',
      ),
      reacao(
        'Armadilha',
        'Quando alguém entra numa Casa ao lado dele.',
        '1d8',
        '1',
        'Engenhosidade',
      ),
    ],
  ),
  ameaca(
    'Cobra de Cordas',
    4,
    'Coisa',
    'cobra',
    'Feita das cordas de um navio afundado. Ainda cheira a sal.',
    [7, 8, 5, 5, 1],
    ['Esforço', 'Reflexos'],
    [
      acao(
        'Enrolar',
        '2d6',
        '2',
        'Esforço',
        'Pega até duas Personas. Quem falha fica Sem Fôlego e presa.',
      ),
      acao('Apertar o nó', '2d6+4', '1', 'Esforço', 'Só em quem está preso.'),
    ],
  ),
  ameaca(
    'Carroça de Dentes',
    5,
    'Coisa',
    'boi',
    'Não tem cavalo. As rodas mastigam a estrada.',
    [9, 9, 5, 6, 2],
    ['Esforço', 'Mundo'],
    [
      acao(
        'Atropelar',
        '2d8+4',
        '1',
        'Reflexos',
        'Passa por até 4 Casas em linha: todos nelas testam.',
      ),
      acao(
        'Mastigar',
        '2d10',
        '1',
        'Esforço',
        'Só em quem está No Chão. Numa Falha Extrema, a Persona perde um membro.',
      ),
      passiva('Casco grosso', 'Sucesso Regular só tira 1 de Proteção dela, mesmo com habilidades.'),
    ],
    { lim: 56, prot: 9 },
  ),
  ameaca(
    'Juiz sem Rosto',
    5,
    'Aparição',
    'mente',
    'Já decidiu. Só quer ouvir o grupo pedir.',
    [6, 6, 6, 10, 9],
    ['Social', 'Emocional', 'Saber'],
    [
      acao(
        'Sentença',
        '2d8+4',
        '5',
        'Emocional',
        'Se falhar, a Persona também perde 1 de Coragem.',
      ),
      acao(
        'Trocar a culpa',
        '',
        '5',
        'Social',
        'Escolhe duas Personas: se as duas falharem, trocam o Estresse de uma região.',
      ),
      reacao(
        'Objeção',
        'Uma vez por rodada, quando alguém gasta Coragem: o gasto não faz efeito se a Persona falhar.',
        '',
        '5',
        'Social',
      ),
    ],
  ),
  ameaca(
    'O Banquete',
    6,
    'Escuridão',
    'castelo',
    'Uma mesa posta no meio do nada. Todos os lugares têm nome.',
    [10, 9, 3, 10, 8],
    ['Social', 'Místico', 'Esforço'],
    [
      acao(
        'Servir',
        '2d10+6',
        '2',
        'Esforço',
        'Numa Falha Extrema, a mesa fica com um membro da Persona.',
      ),
      acao(
        'Convidar',
        '',
        'todos',
        'Social',
        'Quem falha senta à mesa: fica Sem Reação até alguém puxar a cadeira (2PA).',
      ),
      passiva('Fome sem fim', 'Toda Persona na Cena fica com Fome.'),
      passiva(
        'Prato quebrado',
        'A cada 20 de Estresse sofrido, perde 2 de Proteção até o fim da Cena.',
      ),
    ],
    { lim: 90, vel: 0 },
  ),
  ameaca(
    'Aquilo que Apaga',
    6,
    'Escuridão',
    'noct',
    'Onde estava, ninguém lembra o que havia.',
    [8, 8, 9, 10, 7],
    ['Rastro', 'Místico', 'Reflexos'],
    [
      acao(
        'Apagar',
        '2d10+4',
        '3',
        'Reflexos',
        'Se falhar, a Persona esquece uma Habilidade até a próxima Cena de Descanso.',
      ),
      acao(
        'Engolir a luz',
        '',
        'todos',
        'Místico',
        'Apaga as Fontes de Luz de quem falha: No Escuro.',
      ),
      reacao('Não estava ali', 'Uma vez por rodada, ignora um ataque de quem está No Escuro.'),
    ],
  ),
];

export const ACHA_AMEACA = (id: string) => AMEACAS.find((cada) => cada.id === id);
