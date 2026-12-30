/* Geradores da mesa. As tabelas foram escritas para esta ficha, menos onde diz a página do Guia do Narrador. */
import { ABS, COMS, DEFS, INDS, ITENS, NAVS, PROFS } from './dados';
import { CODS } from './dados';
import { DEF2 } from './banco1';
import { CATA } from './fruta';
import {
  D,
  bandoA,
  bl,
  cheia,
  epiA,
  est,
  nomeA,
  prof,
  sonhoA,
  sorteado,
  uid,
  um,
  val,
  type S,
} from './calc';
import { deFr } from './Poderes';
import { GEN, nomeI, type Gd, type Npc } from './mesa';
type P = [string, string];
const V = {
  cara: [
    'cicatriz em cruz no nariz',
    'chapéu maior que a cabeça',
    'dente de ouro que assobia',
    'cabelo que muda com o clima',
    'tatuagem de mapa errado',
    'casaco de gala rasgado',
    'óculos de solda na testa',
    'bigode trançado',
    'pernas compridas demais',
    'sempre com um bicho no ombro',
    'voz fina e corpo enorme',
    'luva só na mão esquerda',
    'sardas que formam uma constelação',
    'capa remendada com bandeira',
  ],
  fala: [
    'fala rimando sem perceber',
    'grita até segredo',
    'trata todo mundo por “jovem”',
    'responde pergunta com pergunta',
    'faz pausa antes da última palavra',
    'ri antes da própria piada',
    'cita um avô que ninguém conheceu',
    'usa palavra difícil errado',
    'fala baixo, e todo mundo se cala',
    'termina tudo com “né não?”',
  ],
  seg: [
    'Já foi da Marinha e saiu com um arquivo',
    'É parente de alguém do bando',
    'Está vendendo vocês desde o primeiro dia',
    'Não sabe nadar e nunca comeu fruta',
    'Tem uma Akuma no Mi guardada e medo de comer',
    'Deve a vida ao vilão da ilha',
    'Usa o nome de um morto',
    'Sabe ler a pedra antiga e finge que não',
    'É a pessoa do cartaz do bar',
    'Matou quem todos acham que fugiu',
  ],
  quer: [
    ...GEN.qr,
    'uma carona para qualquer lugar',
    'alguém que acredite na história',
    'comprar o navio de volta',
    'ver o mar uma última vez',
    'que o chefe caia, sem aparecer',
    'provar que é mais forte que o irmão',
  ],
  of: [
    ...GEN.of,
    'parteira',
    'relojoeira',
    'pastor de caranguejo',
    'fiscal do porto',
    'costureira de vela',
    'dono de taverna',
    'jornalista',
    'juiz aposentado',
    'mergulhadora',
    'criança que manda na rua',
    'padeiro',
    'professora',
  ],
};
const mist = <T>(l: T[]) => [...l].sort(() => Math.random() - 0.5);
export type Tn = 'p' | 'm' | 'c';
/** NPC. Combatente recebe uma ficha completa, a mesma do jogador. */
export const npc = (t: Tn, nv: number, fru: boolean): Npc => {
  const n = nomeA(),
    e = epiA(),
    x: P[] = [
      ['Aparência', um(V.cara)],
      ['Jeito', `${um(GEN.jt)}, ${um(V.fala)}`],
      ['Quer', um(V.quer)],
      ['Segredo', um(V.seg)],
    ];
  if (t === 'c')
    return {
      id: uid(),
      n,
      e,
      img: '',
      s: null,
      x: [['Ofício', um(V.of)], ...x, ['Se brigar', `CR 10, ${3 + D(6)} PV, +2 e 1d4`]],
    };
  let s: S = { ...sorteado(t, nv), nome: n, epi: e, desc: `${x[0][1]}. ${x[1][1]}.` };
  const q = nv >= 15 ? 2 : 1;
  s.ind = mist(INDS.map((i) => i[0]).filter((i) => i !== 'Ambição do Rei')).slice(0, q);
  s.def = mist(DEFS).slice(0, q);
  s.cod = um(CODS)[0];
  s.son = sonhoA();
  const ax = um(PROFS.filter((p) => !['nenhuma', 'arqueologo', s.pf].includes(p.k)));
  if (Math.random() < 0.5) s.auxs = [{ k: ax.k, g: Math.min(8, Math.floor(nv / 2)) }];
  if (fru) s.fru = deFr(um(CATA), nv);
  if (nv >= 12) {
    let p = (nv - 11) * 2;
    const h = { ...s.hk };
    h.arm = Math.min(8, Math.ceil(p * 0.65));
    p -= h.arm;
    h.obs = Math.min(6, p);
    s.hk = h;
  }
  s = cheia(s);
  return {
    id: uid(),
    n,
    e,
    img: '',
    s,
    x: [...x, ['Defeito', `${s.def[0]}. ${DEF2[s.def[0]] ?? ''}`]],
  };
};
export const navio = (k?: string): Gd => {
  const n = k
      ? NAVS.find((q) => q.k === k)!
      : um([NAVS[0], NAVS[0], NAVS[1], NAVS[1], NAVS[1], NAVS[2], NAVS[2], NAVS[3], NAVS[4]]),
    f = um([
      'pirata',
      'mercante',
      'da Marinha',
      'de passageiros',
      'fantasma',
      'de contrabando',
      'baleeiro',
      'de teatro',
      'de médico',
      'roubado',
    ]),
    g = D(Math.max(1, n.max - n.ok)) + n.ok,
    C = mist(COMS.map((c) => c[0])).slice(0, Math.min(n.com, 2 + D(3)));
  return {
    id: uid(),
    g: 'navio',
    t: um([
      'Sardinha Brava',
      'Vovó Trovão',
      'Última Rodada',
      'Costela do Mar',
      'Dona Teimosa',
      'Pé de Vento',
      'Galo Rouco',
      'Bem-te-vi',
      'Marmita de Ouro',
      'Sem Volta',
      'Boa Noite',
      'Risada do Bagre',
      'Meia-Lua',
      'Trovoada',
      'Panela Furada',
      'Rainha de Lata',
    ]),
    k: n.k,
    x: [
      ['Tipo', `${n.n}, ${f}`],
      ['Casco', `${n.pv} PV, CR ${n.cr}, tira ${n.br} de cada dano`],
      ['Velocidade', `${n.no} nós, ${n.mv} m por turno`],
      ['Canhões', `${n.can} ${n.cn}: +${n.ca}, ${n.al} m, 3d10`],
      ['A bordo', `${g} pessoas`],
      ['Capitão', `${nomeA()}, ${epiA()}. ${um(GEN.jt)}`],
      [
        'Figura de proa',
        um([
          'um galo de boca aberta',
          'uma sereia de braços cruzados',
          'uma caveira de abacaxi',
          'um peixe-boi sorrindo',
          'uma mão segurando lanterna',
          'um dragão mal pintado',
          'um dado que sempre cai no seis',
          'uma carranca do rio',
          'uma avó com rolo de macarrão',
        ]),
      ],
      ['Cômodos', C.join(', ')],
      [
        'Carga',
        um([
          'sal, e uma caixa que ninguém abre',
          'quarenta barris de bebida',
          'prisioneiros que juram inocência',
          'armas com o selo raspado',
          'um animal enorme, sedado',
          'laranjas. Só laranjas',
          'o cofre de um nobre',
          'cartas de amor para a ilha inteira',
          'nada, e o casco pesado demais',
          'livros proibidos',
        ]),
      ],
      [
        'Estado',
        um([
          'novo em folha',
          'cheio de remendo',
          'com um mastro a menos',
          'bonito por fora, podre por dentro',
          'com marca de mordida no casco',
          'recém-saído de batalha',
        ]),
      ],
      [
        'Segredo',
        um([
          'Há um compartimento atrás do forno',
          'O navegador muda a rota à noite',
          'O capitão de verdade está preso no porão',
          'Alguém a bordo comeu uma fruta ontem',
          'O navio já afundou uma vez',
          'Eles não sabem que carregam uma bomba',
          'A bandeira é falsa',
        ]),
      ],
    ],
  };
};
/* tesouro, página 76 */
const TES: [number, string][] = [
  [5, 'Nada'],
  [10, 'Uma moeda de ฿ 10'],
  [15, 'Uma moeda de ฿ 100'],
  [20, 'Uma nota de ฿ 1.000'],
  [25, 'Uma garrafa de bebida'],
  [30, 'Um livro velho e útil'],
  [35, 'Uma nota de ฿ 10.000'],
  [40, 'Livro de ofício, grau Amador'],
  [45, 'Ferramentas de ofício'],
  [50, 'Um dial cotidiano'],
  [55, 'Um veneno básico'],
  [60, 'Livro de ofício, grau Profissional'],
  [65, 'Joias ou arte: ฿ 100.000'],
  [70, 'Arma Meito, Wazamono'],
  [75, 'Um dial de guerra'],
  [76, 'Um Eternal Pose'],
  [77, 'Um dial restrito'],
  [78, 'Joias ou arte: ฿ 500.000'],
  [79, 'Livro de ofício, grau Especialista'],
  [80, 'Den-Den Mushi branco'],
  [81, 'Joias ou arte: ฿ 1.000.000'],
  [82, 'Algemas de kairoseki'],
  [83, 'Rede de kairoseki'],
  [84, 'Baú com Akuma no Mi, categoria C'],
  [85, 'Joias ou arte: ฿ 30.000.000'],
  [86, 'Joias ou arte: ฿ 50.000.000'],
  [87, 'Arma Meito, Ryo Wazamono'],
  [88, 'Um equipamento engenhado'],
  [89, 'Joias ou arte: ฿ 150.000.000. Metade antes do nível 11'],
  [90, 'Baú com Akuma no Mi, categoria B'],
  [91, 'Semente Pop Green'],
  [92, 'Joias ou arte: ฿ 250.000.000. Metade antes do nível 11'],
  [93, 'Arma Meito, Ô Wazamono'],
  [94, 'Joias ou arte: ฿ 500.000.000. Metade antes do nível 11'],
  [95, 'Baú com Akuma no Mi, categoria A'],
  [96, '3d10 munições de kairoseki'],
  [97, 'Joias ou arte: ฿ 1.000.000.000. Metade antes do nível 11'],
  [98, 'Arma Meito, Saijo Ô Wazamono'],
  [99, 'Baú com Akuma no Mi, categoria S'],
  [100, 'Raid Suit'],
];
const G = (g: string, t: string, x: P[]): Gd => ({ id: uid(), g, t, x });
const lug = [
  'no farol',
  'no mercado do porto',
  'debaixo da ponte',
  'na casa do prefeito',
  'na caverna da maré',
  'no navio encalhado',
  'no cemitério',
  'no cassino',
  'no topo do vulcão',
  'na cozinha do quartel',
];
export const GERS: { k: string; n: string; i: string; x: string; f: () => Gd }[] = [
  {
    k: 'missao',
    n: 'Missão',
    i: 'treasure-map',
    x: 'Quem pede, o quê, onde e o que dá errado',
    f: () =>
      G(
        'missao',
        um([
          'Um favor pequeno',
          'Dinheiro fácil',
          'Antes do amanhecer',
          'Ninguém pode saber',
          'A última chance',
          'Pelo preço certo',
        ]),
        [
          ['Quem pede', `${nomeA()}, ${um(V.of)}`],
          [
            'Pedido',
            um([
              'achar alguém que sumiu há três dias',
              'escoltar uma carga até a próxima ilha',
              'roubar de volta o que foi roubado',
              'caçar o bicho que afunda barcos',
              'atrasar um navio da Marinha',
              'entregar uma carta em mãos',
              'tirar um inocente da cela',
              'guardar uma pessoa por uma noite',
              'descobrir quem envenena o poço',
              'vencer um torneio no lugar dele',
            ]),
          ],
          ['Onde', um(lug)],
          [
            'Paga',
            um([
              bl(D(10) * 20000),
              bl(D(10) * 100000),
              'um mapa',
              'uma vaga no dique de graça',
              'uma informação sobre o seu sonho',
              'um Log Pose usado',
            ]),
          ],
          [
            'Reviravolta',
            um([
              'Outro grupo quer a mesma coisa',
              'Tem alguém indefeso para proteger no caminho',
              'O vilão não pode morrer, e sabe disso',
              'O prazo acaba mais cedo',
              'Quem pediu mentiu',
              'São dois objetivos, e só dá tempo de um',
              'Cumprir a missão ajuda o inimigo',
              'Só dá certo com a ajuda de um rival',
            ]),
          ],
        ],
      ),
  },
  {
    k: 'vilao',
    n: 'Vilão',
    i: 'pirate-captain',
    x: 'Quem é, o que quer e onde dói',
    f: () =>
      G('vilao', `${nomeA()}, ${epiA()}`, [
        [
          'É',
          um([
            'capitão pirata com fama de generoso',
            'oficial da Marinha condecorado',
            'nobre que coleciona gente',
            'agente do Governo com três nomes',
            'rei de uma ilha só',
            'dona do mercado clandestino',
            'cientista expulso',
            'ex-herói cansado',
          ]),
        ],
        [
          'Quer',
          um([
            'a fruta que alguém do bando comeu',
            'apagar uma ilha do mapa',
            'o trono do irmão',
            'acordar algo no fundo do mar',
            'que todos lembrem o seu nome',
            'dinheiro para comprar o próprio perdão',
            'a pedra antiga',
            'vingança contra quem riu',
          ]),
        ],
        [
          'Como',
          um([
            'compra todo mundo',
            'finge ser o salvador',
            'ameaça família',
            'espalha boato no jornal',
            'manda o segundo no comando',
            'desafia para duelo e trapaceia',
            'espera vocês cansarem',
          ]),
        ],
        [
          'Força',
          um([
            'trezentos homens',
            'uma Logia',
            'Haki que cala a sala',
            'um navio de aço',
            'o respeito do povo',
            'um segredo de vocês',
          ]),
        ],
        [
          'Fraqueza',
          um([
            'a filha não sabe de nada',
            'não suporta ser ignorado',
            'o braço direito quer o lugar dele',
            'a fruta falha quando ele mente',
            'come sempre no mesmo lugar',
            'tem medo do mar',
          ]),
        ],
        [
          'Última fala',
          um([
            '“Você não entende o que segura a porta.”',
            '“Eu já ganhei. Olhe o jornal.”',
            '“Então me mostre o seu sonho.”',
            '“Faça isso, e a ilha afunda comigo.”',
          ]),
        ],
      ]),
  },
  {
    k: 'boato',
    n: 'Boatos',
    i: 'conversation',
    x: 'Três coisas ditas no balcão',
    f: () => {
      const b = [
        'O capitão do quartel tem medo do próprio porão',
        'Quem dorme na praia do norte acorda sem sombra',
        'O prefeito joga carta com pirata toda quinta',
        'Uma fruta foi a leilão e o comprador sumiu',
        'Tem uma ilha que só aparece com nevoeiro',
        'O velho do farol já foi de um bando famoso',
        'Os peixes sumiram desde que o navio preto chegou',
        'Pagam bem por gente que saiba ler pedra',
        'O remédio da médica está sendo diluído',
        'O torneio tem dono, e o dono aposta',
        'Viram um Rei dos Mares fugindo. Fugindo de quê?',
        'Um almirante passou de férias. De férias, eu disse',
        'O carteiro abre as cartas',
        'A espada na parede da taverna é de verdade',
      ];
      const l = mist(b).slice(0, 3);
      return G(
        'boato',
        'No balcão da taverna',
        l.map((x, i) => [['Verdade', 'Meia verdade', 'Mentira'][i], x] as P),
      );
    },
  },
  {
    k: 'taverna',
    n: 'Taverna',
    i: 'beer-stein',
    x: 'Nome, dono, prato e confusão',
    f: () =>
      G(
        'taverna',
        um([
          'O Polvo Sentado',
          'Âncora de Pau',
          'A Última Fritura',
          'Três Goles',
          'Marujo Cansado',
          'Barril sem Fundo',
          'A Sereia Surda',
          'Casa do Troco Errado',
        ]),
        [
          ['Quem atende', `${nomeA()}, ${um(V.cara)}`],
          [
            'Prato',
            um([
              'ensopado que muda de cor',
              'peixe do tamanho da mesa',
              'pão com nome de gente',
              'macarrão que o cozinheiro chora fazendo',
              'carne no osso, sem pergunta',
            ]),
          ],
          [
            'Bebida',
            um([
              'cerveja de abacaxi',
              'rum que apaga vela',
              'leite, e ninguém ri',
              'chá que faz falar a verdade',
            ]),
          ],
          [
            'No canto',
            um([
              'um caçador de recompensas comparando cartazes',
              'marinheiros à paisana',
              'uma mesa só de capitães',
              'alguém chorando alto',
              'uma partida valendo um navio',
            ]),
          ],
          [
            'Confusão',
            um([
              'a conta veio errada, de propósito',
              'uma cadeira voou',
              'alguém reconheceu vocês',
              'o teto caiu',
              'desafio de comida',
              'faltou luz e sobrou gente',
            ]),
          ],
        ],
      ),
  },
  {
    k: 'tesouro',
    n: 'Tesouro',
    i: 'chest',
    x: 'O d100 do Guia, página 76',
    f: () => {
      const l = Array.from({ length: 3 }, () => {
        const d = D(100);
        return [`d100: ${d}`, TES.find((t) => d <= t[0])![1]] as P;
      });
      return G(
        'tesouro',
        um(['Baú enterrado', 'Porão alagado', 'Cofre arrombado', 'Bolsa do vencido']),
        l,
      );
    },
  },
  {
    k: 'mercado',
    n: 'Mercado Negro',
    i: 'swap-bag',
    x: 'O que tem à venda hoje',
    f: () => {
      const l = mist([
        ['Fruta sem nome, talvez podre', 100e6 * D(4)],
        ['Mapa de um quartel', 2e6 * D(5)],
        ['Algemas de kairoseki', 2e6],
        ['Documento de outra pessoa', 500000 * D(4)],
        ['Dial de impacto', 5e6],
        ['Espada com história', 1e6 * D(20)],
        ['Veneno sem cheiro', 300000 * D(5)],
        ['Eternal Pose raspado', 3e6 * D(4)],
        ['Uniforme da Marinha, limpo', 200000],
        ['Um segredo sobre um capitão', 1e6 * D(6)],
        ['Ovo grande e quente', 8e6],
        ...ITENS.slice(4, 6),
      ] as [string, number][]).slice(0, 5);
      return G('mercado', `Banca de ${nomeA()}`, [
        ...l.map(([n, p]) => [n, bl(p)] as P),
        [
          'Regra da casa',
          um([
            'Não pergunte de onde veio',
            'Só troca, sem dinheiro',
            'Paga antes, vê depois',
            'Uma pergunta por visita',
          ]),
        ],
      ]);
    },
  },
  {
    k: 'cidade',
    n: 'Rua da cidade',
    i: 'village',
    x: 'Encontro urbano, d12, página 60',
    f: () => {
      const l: P[] = [
          ['Companhia', 'Alguém simpático demais gruda no grupo. Pode ser espião'],
          ['Bicho solto', 'Fugiu do circo, e está com fome'],
          ['Arauto', 'Um anúncio grita o que vem por aí'],
          ['Batedor de carteira', 'Prestidigitação dele contra a Percepção passiva de um de vocês'],
          ['Bêbado', 'Tem certeza de que conhece você'],
          ['Briga', 'Vocês estão no meio, querendo ou não'],
          ['Corpo', 'Ainda quente, e a guarda dobrando a esquina'],
          ['Espetáculo', 'Música, marionete ou execução pública'],
          ['Menino de rua', 'Segue vocês e sabe de tudo'],
          ['Incêndio', 'Há gente no segundo andar'],
          ['Negócio escuro', 'Dois encapuzados, uma maleta'],
          ['Valentões', `${D(4) + 2} contra um forasteiro. O primeiro que apanhar corre`],
        ],
        d = D(12);
      return G('cidade', l[d - 1][0], [
        ['d12', String(d)],
        ['Acontece', l[d - 1][1]],
        ['Onde', um(lug)],
      ]);
    },
  },
  {
    k: 'mato',
    n: 'Mata e estrada',
    i: 'forest',
    x: 'O que tem na trilha',
    f: () =>
      G(
        'mato',
        um(['No meio da trilha', 'Depois da curva', 'Quando a chuva para', 'Na hora de acampar']),
        [
          [
            'Acham',
            um([
              'pegada maior que um bote',
              'uma ponte cortada pela metade',
              'fumaça de fogueira recente',
              'uma estátua com o rosto de um de vocês',
              'frutas doces demais',
              'uma rede de caça armada',
              'um velho sentado, esperando',
              'ossos arrumados em círculo',
            ]),
          ],
          [
            'Perigo',
            um([
              'chão que cede: Destreza CD 13',
              'enxame: Constituição CD 12',
              'rio cheio: Atletismo CD 15',
              'um predador atrás do cheiro',
              'calor: um nível de exaustão sem água',
              'nenhum. E isso assusta',
            ]),
          ],
          [
            'Ajuda',
            um([
              'água limpa',
              'um atalho',
              'erva que fecha ferida',
              'um bicho que guia',
              'abrigo seco',
            ]),
          ],
        ],
      ),
  },
  {
    k: 'armadilha',
    n: 'Armadilha',
    i: 'wolf-trap',
    x: 'Gatilho, efeito, CD e como parar',
    f: () => {
      const p = um(['Incomoda', 'Perigosa', 'Mortal']),
        i = ['Incomoda', 'Perigosa', 'Mortal'].indexOf(p);
      return G(
        'armadilha',
        um([
          'Beijo do Capitão',
          'O Degrau que Falta',
          'Boa Noite, Ladrão',
          'Dentadura',
          'Presente de Boas-Vindas',
          'Cama de Prego',
        ]),
        [
          [
            'Gatilho',
            um([
              'pisar na laje solta',
              'abrir o baú',
              'puxar a corda errada',
              'falar alto',
              'tirar a joia do lugar',
              'cruzar a luz',
            ]),
          ],
          [
            'Efeito',
            um([
              'dardos com veneno',
              'rede do teto',
              'fosso com espinhos',
              'estátua que cospe fogo',
              'bola de pedra ladeira abaixo',
              'sala que enche de água',
              'teto que desce',
            ]),
          ],
          [
            'Perigo',
            `${p}. CD ${[10 + D(2) - 1, 11 + D(4), 15 + D(5)][i]}, ataque +${[2 + D(3), 5 + D(3), 8 + D(4)][i]}`,
          ],
          [
            'Dano',
            [
              '1d10 até o nível 4, 2d10 até o 10, 4d10 até o 16',
              '2d10 até o nível 4, 4d10 até o 10, 10d10 até o 16',
              '4d10 até o nível 4, 10d10 até o 10, 18d10 até o 16',
            ][i],
          ],
          [
            'Como parar',
            um([
              'travar com uma faca',
              'achar a segunda alavanca',
              'água na engrenagem',
              'peso igual no lugar',
              'cortar o fio azul. Qual é o azul?',
            ]),
          ],
        ],
      );
    },
  },
  {
    k: 'fuga',
    n: 'Perseguição',
    i: 'sprint',
    x: 'Complicações da rodada, página 110',
    f: () => {
      const u: P[] = [
          ['Carroça atravessada', 'Acrobacia CD 15, ou perde 3 m'],
          ['Multidão', 'Atletismo ou Acrobacia CD 10, ou perde 3 m'],
          ['Vitrine', 'Força CD 10 para atravessar. Falhou, cai'],
          ['Barris e caixotes', 'Acrobacia ou Sabedoria CD 10, ou perde 3 m'],
          ['Chão molhado', 'Destreza CD 10, ou cai'],
          ['Cães brigando', 'Acrobacia CD 10, ou leva 1d4 e perde 1,5 m'],
          ['Briga de bar na rua', 'CD 10, ou leva 2d4 e perde 3 m'],
          ['Mendigo no caminho', 'CD 10, ou jogue uma moeda'],
          ['Guarda confuso', 'Ataca com +5 e 1d6+3 quem correr 6 m'],
          ['Curva fechada', 'Destreza CD 10, ou 1d4 na parede'],
        ],
        m: P[] = [
          ['Arbusto', 'Atletismo ou Acrobacia CD 10, ou perde 1,5 m'],
          ['Chão torto', 'Acrobacia CD 10, ou perde 3 m'],
          ['Enxame', 'Ataca com +3 e 4d4'],
          ['Riacho ou ravina', 'CD 10, ou perde 3 m'],
          ['Poeira nos olhos', 'Constituição CD 10, ou fica cego no turno'],
          ['Buraco', 'Destreza CD 10, ou cai e leva 1d6 a cada 6 m'],
          ['Rede de caçador', 'Destreza CD 15, ou fica impedido'],
          ['Bichos em fuga', 'Destreza CD 10, ou 1d4 e 1d4'],
          ['Espinheiro', 'Destreza CD 15, ou 1d10'],
          ['Algo da mata entra na corrida', 'Escolha uma criatura do lugar'],
        ];
      const r = (l: P[], t: string): P => {
        const d = D(20);
        return [t, d <= 10 ? `${l[d - 1][0]}. ${l[d - 1][1]}` : 'Caminho livre'];
      };
      return G('fuga', 'Rodada da perseguição', [
        r(u, 'Na cidade'),
        r(m, 'Na mata'),
        [
          'No telhado',
          um([
            'Telha solta: Acrobacia CD 12',
            'Salto de 4 m: Atletismo CD 14',
            'Varal: dá para usar',
            'Pombos: desvantagem na Percepção',
            'Livre',
          ]),
        ],
      ]);
    },
  },
  {
    k: 'festa',
    n: 'Acontece na ilha',
    i: 'firework-rocket',
    x: 'O evento do dia',
    f: () =>
      G(
        'festa',
        um([
          'Aniversário da rainha',
          'Chegada do circo',
          'Execução ao meio-dia',
          'Festa da colheita',
          'Eclipse',
          'Funeral de alguém amado',
          'Formatura de cadetes',
          'Torneio',
          'Julgamento',
          'Casamento arranjado',
          'Coroação',
          'Um cometa',
          'Assinatura de um tratado',
          'Levante popular',
        ]),
        [
          [
            'Todo mundo',
            um([
              'usa branco',
              'bebe desde cedo',
              'finge que está feliz',
              'fecha a janela às seis',
              'aposta',
            ]),
          ],
          [
            'O problema',
            um([
              'falta o convidado principal',
              'alguém trocou os fogos por pólvora de canhão',
              'o noivo fugiu',
              'a coroa é falsa',
              'o condenado é inocente',
              'a Marinha quer uma lista de nomes',
            ]),
          ],
          [
            'O dilema',
            um([
              'dois aliados que se odeiam, e vocês precisam dos dois',
              'salvar os reféns ou pegar o vilão',
              'um amigo pede para poupar quem não merece',
              'o código de honra de um de vocês atrapalha',
              'dois conselhos opostos, de quem vocês respeitam',
            ]),
          ],
        ],
      ),
  },
  {
    k: 'jornal',
    n: 'Jornal',
    i: 'scroll-unfurled',
    x: 'A manchete que a gaivota trouxe',
    f: () =>
      G('jornal', um(['Edição extra', 'Edição da manhã', 'Edição molhada']), [
        [
          'Manchete',
          um([
            `${bandoA()} somem com a frota inteira`,
            `Recompensa de ${nomeA()} triplica`,
            `Rei cai, e ninguém assume a culpa`,
            `Marinha nega ilha destruída`,
            `Fruta rara vai a leilão em ${nomeI()}`,
            `Bando novo afunda três navios`,
          ]),
        ],
        [
          'No rodapé',
          um([
            'anúncio de sorvete',
            'pedido de casamento',
            'uma receita com erro',
            'desculpa do jornal pela foto de ontem',
            'horóscopo: evite água',
          ]),
        ],
        [
          'O que não contaram',
          um([
            'foi um acidente',
            'o herói da foto não estava lá',
            'quem escreveu sumiu',
            'há sobreviventes',
            'o bando de vocês está na foto, lá no fundo',
          ]),
        ],
      ]),
  },
  {
    k: 'bando',
    n: 'Bando rival',
    i: 'pirate-flag',
    x: 'Nome, gente e motivo da briga',
    f: () => {
      const n = 3 + D(5);
      return G('bando', bandoA(), [
        ['Capitão', `${nomeA()}, ${epiA()}`],
        ['Recompensa', bl(um([8, 15, 30, 55, 80, 120, 260]) * 1e6)],
        ['Braço direito', `${nomeA()}, ${um(V.cara)}`],
        ['Tripulação', `${n} que importam, e mais ${D(10) * 8}`],
        [
          'Marca',
          um([
            'cantam antes de atacar',
            'nunca atacam navio menor',
            'deixam uma flor',
            'cobram pedágio',
            'só lutam de noite',
            'pedem licença',
          ]),
        ],
        [
          'Problema com vocês',
          um([
            'querem o mesmo tesouro',
            'vocês comeram a comida deles',
            'o capitão perdeu uma aposta',
            'dívida antiga do navio',
            'nenhum, e querem amizade. Estranho',
          ]),
        ],
      ]);
    },
  },
  {
    k: 'objeto',
    n: 'Objeto esquisito',
    i: 'cut-diamond',
    x: 'Para achar no bolso do inimigo',
    f: () =>
      G(
        'objeto',
        um([
          'Bússola que aponta para quem mente',
          'Concha que guarda uma risada',
          'Garrafa com mar dentro',
          'Dado sem o número um',
          'Chave que serve em qualquer porta, uma vez',
          'Luva que faz cócegas',
          'Mapa que muda com a lua',
          'Apito que só bicho escuta',
          'Lenço que nunca molha',
          'Relógio que anda para trás',
        ]),
        [
          ['Dono antigo', `${nomeA()}, ${um(V.of)}`],
          [
            'Custo',
            um([
              'dá azar por um dia',
              'só funciona no escuro',
              'faz barulho',
              'cheira mal',
              'nenhum, e isso preocupa',
            ]),
          ],
          [
            'Quem procura',
            um(['o Governo', 'uma criança', 'dois bandos', 'ninguém, por enquanto']),
          ],
        ],
      ),
  },
  {
    k: 'folga',
    n: 'Dia de folga',
    i: 'bed',
    x: 'O que rolou enquanto descansavam',
    f: () => {
      const i = um(ABS);
      return G('folga', 'Um dia sem luta', [
        [
          'Um de vocês',
          um([
            'ganhou um concurso sem querer',
            'foi confundido com alguém importante',
            'dormiu no telhado e perdeu o café',
            'fez um amigo que não devia',
            'aprendeu um prato',
            'perdeu dinheiro no jogo',
            'achou um gato',
          ]),
        ],
        [
          'Rende',
          um([
            'a carta de alguém',
            `vantagem no próximo teste de ${i.n}`,
            bl(D(20) * 1000),
            'um contato no porto',
            'um dia de treino que vale por dois',
            'uma dívida',
          ]),
        ],
      ]);
    },
  },
];
/** Resumo de luta de uma ficha. */
export const resumo = (s: S) => ({
  nv: s.nv,
  prof: prof(s),
  est: est(s.est)?.n ?? '',
  hab: ABS.map((a) => `${a.s} ${val(s, a.k)}`).join('  '),
});
