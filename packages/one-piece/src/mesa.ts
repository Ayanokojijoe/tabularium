/* Mesa do mestre: inimigos, ilhas, mar e guerra. Os inimigos e as tabelas foram criados para esta ficha. */
import { conserta, lerFr, uid, um, type Fru, type S } from './calc';
export interface Cb {
  id: string;
  n: string;
  i: number;
  pv: number;
  pvm: number;
  cr: number;
  x: string;
  j: boolean;
  cd: string;
  nd?: string;
}
/** Gente do mestre. Quem luta tem ficha inteira. */
export interface Npc {
  id: string;
  n: string;
  e: string;
  img: string;
  s: S | null;
  x: [string, string][];
}
/** Resultado guardado de um gerador. */
export interface Gd {
  id: string;
  g: string;
  t: string;
  x: [string, string][];
  k?: string;
  img?: string;
}
export interface Fm extends Fru {
  id: string;
}
export interface Il {
  id: string;
  t: string;
  x: [string, string][];
}
export interface Fo {
  n: string;
  h: number;
  nd: number;
  can: number;
  muro: boolean;
  com: number;
  inf: number;
}
export interface Mesa {
  cb: Cb[];
  vez: number;
  rod: number;
  il: Il[];
  nota: string;
  fo: [Fo, Fo];
  npc: Npc[];
  fr: Fm[];
  ini: In[];
  gd: Gd[];
  nvs: number[];
  mar: Mr[];
}
/** Controle de méritos dos marinheiros da mesa. */
export interface Mr {
  id: string;
  n: string;
  mer: number;
  pat: number;
}
const FO = (n: string, h: number, nd: number, can: number, com: number): Fo => ({
  n,
  h,
  nd,
  can,
  muro: false,
  com,
  inf: 0,
});
export const MESA0: Mesa = {
  cb: [],
  vez: 0,
  rod: 1,
  il: [],
  nota: '',
  npc: [],
  fr: [],
  ini: [],
  gd: [],
  nvs: [1, 1, 1, 1],
  mar: [],
  fo: [FO('Nosso bando', 40, 3, 5, 8), FO('Navio da Marinha', 80, 3, 7, 12)],
};
const n = (v: unknown, d: number, a: number, b: number) =>
    typeof v === 'number' && Number.isFinite(v) ? Math.max(a, Math.min(b, v)) : d,
  st = (v: unknown, m = 400) => (typeof v === 'string' ? v.slice(0, m) : ''),
  ob = (v: unknown) => (v && typeof v === 'object' ? (v as Record<string, unknown>) : {});
const im = (v: unknown) => (typeof v === 'string' && v.startsWith('data:image/') ? v : ''),
  ar = (v: unknown, m: number) =>
    (Array.isArray(v) ? v : []).filter((c) => c && typeof c === 'object').slice(0, m) as Record<
      string,
      unknown
    >[],
  pr = (v: unknown) =>
    (Array.isArray(v) ? v : [])
      .filter(Array.isArray)
      .slice(0, 24)
      .map((w) => [st(w[0], 60), st(w[1], 900)] as [string, string]);
export const lerMesa = (v: unknown): Mesa => {
  const q = ob(v),
    fo = Array.isArray(q.fo) ? q.fo : [],
    F = (z: unknown, d: Fo): Fo => {
      const f = ob(z);
      return {
        n: st(f.n, 60) || d.n,
        h: n(f.h, d.h, 1, 1e6),
        nd: n(f.nd, d.nd, 0, 30),
        can: n(f.can, d.can, 0, 999),
        muro: !!f.muro,
        com: n(f.com, d.com, 0, 30),
        inf: n(f.inf, 0, 0, 5),
      };
    };
  return {
    mar: ar(q.mar, 40).map((c) => ({
      id: st(c.id, 20) || uid(),
      n: st(c.n, 60),
      mer: n(c.mer, 0, -99, 9999),
      pat: n(c.pat, 0, 0, 17),
    })),
    cb: (Array.isArray(q.cb) ? q.cb : []).slice(0, 60).map((z) => {
      const c = ob(z);
      return {
        id: st(c.id, 20) || uid(),
        n: st(c.n, 60),
        i: n(c.i, 0, -20, 60),
        pv: n(c.pv, 1, -999, 9999),
        pvm: n(c.pvm, 1, 0, 9999),
        cr: n(c.cr, 10, 0, 60),
        x: st(c.x),
        j: !!c.j,
        cd: st(c.cd, 100),
        ...(c.nd ? { nd: st(c.nd, 5) } : {}),
      };
    }),
    vez: n(q.vez, 0, 0, 60),
    rod: n(q.rod, 1, 1, 999),
    il: (Array.isArray(q.il) ? q.il : []).slice(0, 30).map((z) => {
      const c = ob(z);
      return {
        id: st(c.id, 20) || uid(),
        t: st(c.t, 90),
        x: (Array.isArray(c.x) ? c.x : [])
          .filter(Array.isArray)
          .slice(0, 12)
          .map((w) => [st(w[0], 40), st(w[1], 400)] as [string, string]),
      };
    }),
    nota: st(q.nota, 30000),
    fo: [F(fo[0], MESA0.fo[0]), F(fo[1], MESA0.fo[1])],
    npc: ar(q.npc, 80).map((c) => ({
      id: st(c.id, 20) || uid(),
      n: st(c.n, 90),
      e: st(c.e, 90),
      img: im(c.img),
      s: c.s ? conserta(c.s) : null,
      x: pr(c.x),
    })),
    fr: ar(q.fr, 80).map((c) => ({ ...lerFr(c), id: st(c.id, 20) || uid() })),
    ini: (Array.isArray(q.ini) ? q.ini : [])
      .filter(Array.isArray)
      .slice(0, 80)
      .map(
        (w) =>
          [
            st(w[0], 90) || 'Sem nome',
            (['p', 'm', 'b'].includes(w[1]) ? w[1] : 'b') as 'b',
            st(w[2], 5) || '1',
            n(w[3], 12, 0, 60),
            n(w[4], 20, 1, 99999),
            n(w[5], 3, 0, 40),
            st(w[6], 300),
            st(w[7], 40) || 'pirate-skull',
            st(w[8], 900),
          ] as In,
      ),
    gd: ar(q.gd, 120).map((c) => ({
      id: st(c.id, 20) || uid(),
      g: st(c.g, 30),
      t: st(c.t, 120),
      x: pr(c.x),
      ...(c.k ? { k: st(c.k, 4) } : {}),
      ...(im(c.img) ? { img: im(c.img) } : {}),
    })),
    nvs:
      Array.isArray(q.nvs) && q.nvs.length
        ? q.nvs.slice(0, 10).map((v) => n(v, 1, 1, 20))
        : [1, 1, 1, 1],
  };
};
export type In = [
  n: string,
  g: 'p' | 'm' | 'b',
  nd: string,
  cr: number,
  pv: number,
  at: number,
  d: string,
  i: string,
  x: string,
];
export const INIM: In[] = [
  [
    'Pirata bêbado',
    'p',
    '1/8',
    10,
    9,
    3,
    '1d6+1',
    'beer-stein',
    'Cai sozinho em resistência de Destreza',
  ],
  [
    'Pirata comum',
    'p',
    '1/4',
    12,
    16,
    4,
    '1d6+2',
    'pirate-skull',
    'Em grupo de três, +1 para acertar',
  ],
  [
    'Pistoleiro de convés',
    'p',
    '1/2',
    13,
    22,
    5,
    '1d8+3',
    'pistol-gun',
    '9/15 m. Foge quando sobra sozinho',
  ],
  [
    'Espadachim de aluguel',
    'p',
    '2',
    14,
    48,
    6,
    '2 golpes de 1d8+3',
    'katana',
    'Reação: +2 na CR contra um golpe',
  ],
  ['Brutamontes', 'p', '3', 13, 75, 7, '2 golpes de 1d10+4', 'muscle-up', 'Acertou, empurra 3 m'],
  [
    'Imediato cruel',
    'p',
    '5',
    16,
    105,
    8,
    '2 golpes de 2d6+4',
    'saber-and-pistol',
    'Uma vez por luta, manda dois aliados atacarem',
  ],
  [
    'Capitão de Blue',
    'p',
    '8',
    17,
    160,
    9,
    '3 golpes de 2d6+5',
    'pirate-captain',
    'Grita uma ordem: aliados com vantagem por uma rodada',
  ],
  [
    'Usuário de fruta',
    'p',
    '9',
    16,
    150,
    9,
    'Área de 9d6, CD 16',
    'trophy',
    'No mar, afunda. Sorteie a fruta na aba Frutas',
  ],
  [
    'Supernova',
    'p',
    '13',
    19,
    245,
    12,
    '3 golpes de 3d8+6',
    'star-swirl',
    'Haki do Armamento: +1d6 e acerta Logia',
  ],
  [
    'Senhor de território',
    'p',
    '18',
    21,
    380,
    15,
    '4 golpes de 4d8+8',
    'crowned-skull',
    'Haki do Rei: Espírito CD 20 ou desmaia',
  ],
  ['Recruta', 'm', '1/8', 11, 10, 3, '1d6+1', 'person', 'Obedece até correr'],
  [
    'Soldado',
    'm',
    '1/4',
    13,
    18,
    4,
    '1d6+2, ou mosquete 1d8+2',
    'rifle',
    'Fila de tiro: três juntos, +2',
  ],
  ['Sargento', 'm', '1', 14, 38, 5, '2 golpes de 1d8+3', 'rank-3', 'Recrutas a 9 m não fogem'],
  [
    'Tenente',
    'm',
    '4',
    16,
    85,
    7,
    '2 golpes de 2d6+4',
    'saber-and-pistol',
    'Conhece Soru: +3 m sem reação',
  ],
  [
    'Tenente-Comandante',
    'm',
    '8',
    17,
    150,
    9,
    '2 golpes de 3d6+5',
    'sergeant',
    'Soru e Tekkai: reação, −3d8 de dano',
  ],
  [
    'Capitão da Marinha',
    'm',
    '12',
    18,
    220,
    11,
    '3 golpes de 3d6+6',
    'captain-hat-profile',
    'Haki do Armamento inexperiente',
  ],
  [
    'Comodoro',
    'm',
    '14',
    19,
    260,
    12,
    '3 golpes de 3d8+6',
    'medal',
    'Haki treinado. Chama um navio em 2 rodadas',
  ],
  [
    'Contra-Almirante',
    'm',
    '16',
    20,
    310,
    13,
    '3 golpes de 4d8+7',
    'medal-skull',
    'Haki treinado e kairoseki no bolso',
  ],
  [
    'Vice-Almirante',
    'm',
    '18',
    21,
    370,
    15,
    '4 golpes de 4d8+8',
    'laurels',
    'Dois Hakis de perito',
  ],
  [
    'Almirante',
    'm',
    '20',
    22,
    480,
    17,
    '4 golpes de 5d8+9, ou área de 15d6',
    'laurel-crown',
    'Logia. Fala pouco',
  ],
  [
    'Agente secreto',
    'm',
    '10',
    18,
    170,
    11,
    '3 golpes de 2d8+6',
    'spy',
    'Seis poderes. Estava na festa o tempo todo',
  ],
  [
    'Máquina de guerra',
    'm',
    '11',
    19,
    240,
    10,
    'Laser em linha: 8d8, CD 17',
    'robot-golem',
    'Não sente medo nem dor',
  ],
  [
    'Caranguejo do tamanho de um bote',
    'b',
    '1',
    15,
    40,
    5,
    '1d10+3 e agarra',
    'crab',
    'Gosta de coisa brilhante',
  ],
  ['Lobo de neve', 'b', '1/2', 13, 22, 4, '1d8+2 e derruba', 'wolf-head', 'Caça em bando'],
  [
    'Macaco lutador',
    'b',
    '2',
    14,
    45,
    6,
    '2 golpes de 1d8+3',
    'gorilla',
    'Imita o último golpe que viu',
  ],
  [
    'Tubarão de costas largas',
    'b',
    '3',
    13,
    80,
    7,
    '2d10+4',
    'shark-fin',
    'Vantagem em quem sangra',
  ],
  [
    'Tigre de duas presas',
    'b',
    '5',
    15,
    110,
    8,
    '2 golpes de 2d8+5',
    'saber-toothed-cat-head',
    'Bote: começa a luta com vantagem',
  ],
  [
    'Lagarto antigo',
    'b',
    '8',
    17,
    190,
    10,
    '3d12+7',
    'dinosaur-rex',
    'Dobro de dano em estruturas',
  ],
  [
    'Lula das profundezas',
    'b',
    '11',
    16,
    260,
    11,
    '3 tentáculos de 2d10+6',
    'giant-squid',
    'Agarra o navio',
  ],
  [
    'Rei dos Mares',
    'b',
    '17',
    18,
    460,
    14,
    '6d12+9, engole',
    'sea-dragon',
    'Do tamanho de uma ilha. Melhor remar',
  ],
];
const T = {
  cl: [
    'Verão que não acaba',
    'Inverno de tempestade seca',
    'Primavera com pólen que dá sono',
    'Outono de vento laranja',
    'Chuva de baixo para cima às três da tarde',
    'Quatro estações, uma em cada praia',
    'Noite de vinte horas',
    'Neblina doce, com gosto de pera',
  ],
  tr: [
    'Ruas em espiral até um farol apagado',
    'Casas penduradas na barriga de um arco de pedra',
    'Mata de cogumelos maiores que mastro',
    'Um navio de guerra encalhado virou prefeitura',
    'Canais no lugar de ruas, e barco no lugar de cavalo',
    'Vulcão que tosse e nunca entra em erupção',
    'Pontes entre árvores, ninguém pisa no chão',
    'Uma cidade só de escadas',
  ],
  po: [
    'Pescadores que contam mentira por esporte',
    'Gente que não diz o próprio nome a estranho',
    'Todos usam máscara desde o acidente',
    'Artesãos de sino, meio surdos',
    'Crianças mandam, adultos fingem que não',
    'Cozinheiros rivais divididos por uma rua',
    'Um povo que dorme de dia',
    'Ex-piratas aposentados e fofoqueiros',
  ],
  ma: [
    'Um capitão da Marinha cobra imposto por respirar',
    'Um bando tomou o porto e vende água',
    'O prefeito é bom demais, e ninguém pergunta por quê',
    'Uma nobre quer comprar a ilha com o povo dentro',
    'Um agente do Governo procura um livro',
    'O dono do cassino guarda as dívidas de todos',
    'O monstro da mata é o médico desaparecido',
    'Dois irmãos brigam pela coroa e usam vocês',
  ],
  sg: [
    'Embaixo do poço há uma pedra com escrita antiga',
    'A ilha anda, um metro por dia',
    'Quem morre aqui aparece na praia do outro lado',
    'O farol chama os Reis dos Mares',
    'Existe uma fruta no altar, e é falsa',
    'O mapa do tesouro é a tatuagem do padeiro',
    'A comida típica dá três dias de sonho ruim',
    'O fundador ainda está vivo, e é uma criança',
  ],
  te: [
    'Um Eternal Pose sem nome',
    'Uma espada boa em mãos erradas',
    'Meio mapa',
    'Uma Akuma no Mi dentro do cofre do prefeito',
    'Sementes que crescem em um minuto',
    '฿ 20.000.000 em moedas velhas',
    'Uma receita que cura qualquer coisa, menos saudade',
    'O diário de bordo de um bando sumido',
  ],
  fe: [
    'Corrida de barril ladeira abaixo',
    'Um torneio de luta com regra demais',
    'Festa do peixe, com briga marcada',
    'Casamento que precisa ser impedido',
    'Um julgamento injusto ao meio-dia',
    'Leilão de navio',
    'Concurso de comida',
    'Nada. Silêncio total. Estranho',
  ],
};
export const nomeI = () => um(NA);
const NA = [
  'Pitorra',
  'Garoupa',
  'Sino Torto',
  'Três Marés',
  'Bico Doce',
  'Karabó',
  'Vela Branca',
  'Monjolo',
  'Última Lua',
  'Pé de Sal',
  'Tamborim',
  'Cascabulho',
  'Orvalho',
  'Quebra-Nariz',
  'Zunzum',
];
export const ilha = (): Il => ({
  id: uid(),
  t: `Ilha ${um(NA)}`,
  x: [
    ['Clima', um(T.cl)],
    ['Lugar', um(T.tr)],
    ['Povo', um(T.po)],
    ['Problema', um(T.ma)],
    ['Segredo', um(T.sg)],
    ['Tesouro', um(T.te)],
    ['Hoje tem', um(T.fe)],
  ],
});
export const MAR: [string, string][] = [
  ['Calmaria', 'Sem vento. Um dia a mais e gente entediada'],
  ['Tempestade', 'Navegação CD 15. Falhou, o navio leva 4d10'],
  ['Navio à deriva', 'Tem alguém batendo por dentro do casco'],
  ['Jornal', 'A gaivota traz os cartazes novos. Alguém subiu'],
  ['Pesca enorme', 'Comida para uma semana, se conseguirem puxar'],
  ['Marinha no horizonte', 'Bandeira branca de gaivota, a meia hora'],
  ['Bando rival', 'Eles acham que a rota é deles'],
  ['Redemoinho', 'Navegação CD 17 ou o leme trava'],
  ['Rei dos Mares', 'Dormindo. Bem embaixo do navio'],
  ['Náufrago', 'Agradecido, faminto e procurado'],
  ['Mercador', 'Vende barato demais'],
  ['Neblina', 'Vozes conhecidas chamando pelo nome'],
  ['Chuva de peixe', 'Escorrega, mas alimenta'],
  ['Barril com bilhete', 'Um pedido de ajuda de doze anos atrás'],
  ['Ilha fora do mapa', 'O Log Pose aponta para dois lugares'],
  ['Festa', 'Aniversário de alguém. Todo mundo esqueceu'],
];
export const GEN = {
  of: [
    'taverneira',
    'carteiro',
    'fabricante de pipa',
    'cobradora de dívida',
    'cozinheiro de navio',
    'coveiro animado',
    'dona de cassino',
    'pintor de cartaz',
    'marinheira de folga',
    'contador de história',
    'vendedora de mapa falso',
    'ex-gladiador',
  ],
  jt: [
    'ri no fim de cada frase',
    'fala de si na terceira pessoa',
    'nunca termina de comer',
    'pede desculpa antes de bater',
    'coleciona botões',
    'tem medo de gaivota',
    'dorme em pé',
    'aposta em tudo',
    'chora fácil',
    'cheira a pólvora e canela',
  ],
  qr: [
    'sair desta ilha hoje',
    'achar a irmã',
    'pagar o que deve',
    'provar que viu o monstro',
    'entrar para o bando',
    'que todos esqueçam seu nome antigo',
    'vingança, mas educada',
    'vender um segredo',
  ],
};
/** Teste de Guerra do livro, página 276. */
export const modG = (a: Fo, b: Fo): [number, string][] => {
  const r = a.h / b.h,
    l: [number, string][] = [
      [r >= 2 ? 3 : r > 1 ? 1 : r === 1 ? 0 : r > 0.5 ? -1 : -3, 'Homens'],
      [a.nd, 'Nível de Desafio das tropas'],
      [Math.floor(a.can / 6), 'Canhões'],
    ],
    d = a.com - b.com;
  if (a.muro) l.push([5, 'Muro']);
  l.push([d >= 4 ? 3 : d >= 2 ? 1 : d <= -4 ? -3 : d <= -2 ? -1 : 0, 'Comandante']);
  if (a.inf) l.push([a.inf, 'Influência']);
  return l;
};
