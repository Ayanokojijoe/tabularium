/* Ofícios por extenso e preços. OP RPG 1.4, p. 122 a 156 e 221 a 233. */
import type { Par } from './banco1';
export const NVP = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 15],
  SUB = ['Novato', 'Intermediário', 'Veterano'];
const rep = (l: string[]) => [...l.slice(0, 4).flatMap((x) => [x, x, x]), l[4]];
export interface P2 {
  cols: [string, string[]][];
  con: [string, string, 1?][];
  ev: [string, string, string, string, string];
  fer: string;
}
export const PRO2: Record<string, P2> = {
  adestrador: {
    cols: [
      ['Vida do bicho', NVP.map((_, i) => `+${(i + 1) * 10}`)],
      ['CR', rep(['+1', '+2', '+3', '+4', '+6'])],
      ['Dano', rep(['1d4', '1d6', '1d8', '1d10', '1d12'])],
    ],
    con: [
      [
        'Vínculo Animal',
        'Um animal só seu, que cresce com você. Montado nele, sem penalidade. Se morrer ou for trocado, o novo sobe uma subdivisão a cada 2 dias. Tem PE iguais ao seu nível e dobra a sua conta de comida.',
      ],
      [
        'Treinamento Animal',
        'Ensina ao bicho treinos que você já tem, até 3. Leva 20 dias a mais e não gasta XP.',
        1,
      ],
    ],
    ev: [
      'O bicho precisa da sua ação para agir. +2 em uma habilidade dele agora e a cada grau.',
      'O bicho age sozinho. Você acalma animais mansos pequenos. Treinos levam só 10 dias a mais.',
      'Acalma animais mansos grandes. O bicho cresce uma categoria. Sem dias a mais nos treinos.',
      'Acalma feras pequenas. O bicho ataca 2 vezes e aprende até treino que você não tem, com CD 18. Tudo na metade do tempo.',
      'Acalma feras grandes. Nenhum bicho te assusta. O seu aprende até 5 treinos.',
    ],
    fer: 'Livros de veterinária, chicote, apito, 2 kits de tratamento, 3 de primeiros socorros',
  },
  arqueologo: {
    cols: [
      ['Dias de estudo', NVP.map((_, i) => String(15 - i))],
      ['Avaliar', NVP.map((_, i) => `CD ${22 - i}`)],
      [
        'Tesouro',
        [
          '500 mil',
          '600 mil',
          '700 mil',
          '800 mil',
          '900 mil',
          '1 mi',
          '10 mi',
          '25 mi',
          '50 mi',
          '100 mi',
          '150 mi',
          '200 mi',
          '500 mi',
        ],
      ],
    ],
    con: [
      [
        'Encontrar Tesouro',
        'Com Analisar Ruínas, role 1d8: 1, 3, 5 e 7 são ouro, no valor da tabela. 2, dial. 4, espada Meito. 6, engenhoca. 8, Akuma no Mi.',
      ],
      ['Explorador Atento', 'Vantagem em testes e resistências contra armadilhas e ruínas.'],
      [
        'Poneglyphs',
        'Histórico CD 20, Instrutivo CD 25, Caminho CD 30. Se falhar, entende um pedaço e tenta de novo depois dos dias de estudo.',
      ],
      [
        'Identificar Akuma no Mi',
        'Avaliar Artefatos: CD 15 para fruta famosa, 20 para obscura e 25 para desconhecida.',
      ],
    ],
    ev: [
      'Reconhece relíquias e tenta ler línguas mortas.',
      'Pode ler Poneglyphs históricos.',
      'Pode ler os instrutivos, que apontam outros Poneglyphs e armas antigas.',
      'Pode ler os do Caminho. Refaz a jogada de tesouro uma vez.',
      'Passa sempre em História. Rola duas vezes qual artefato achou e escolhe.',
    ],
    fer: 'Livros de história, chicote, porta-mapas, caderno, kit de escalada',
  },
  cacador: {
    cols: [
      [
        'Recompensa, morto',
        ['30%', '35%', '40%', '40%', '45%', '50%', '50%', '55%', '60%', '60%', '65%', '70%', '85%'],
      ],
      ['Cura', NVP.map((_, i) => `${i + 1}d6`)],
      ['Curativo', NVP.map((_, i) => `${15 - i} min`)],
    ],
    con: [
      [
        'Informações Confiáveis',
        'Teste de Caça para saber da presa: gente comum CD 17, figura pública 14, procurado 16, identidade oculta 25, lenda 30. Custa de ฿ 5.000 a 25.000 em agrados.',
      ],
      [
        'Alvo Marcado',
        'Vantagem para rastrear, lembrar e se esconder do alvo. Terreno não te atrasa na perseguição, e ele tem desvantagem para te achar.',
        1,
      ],
      [
        'Contratos Clandestinos',
        'Um oficial corrupto paga 70% por vivo, e por morto, o que diz a tabela.',
      ],
      [
        'Cuidar de Ferimentos',
        'Um kit e Conhecimentos Gerais: CD 8 em si, 10 nos outros. Cura os dados da tabela, uma vez por dia em cada um.',
      ],
      [
        'Navegação Básica',
        'Navega nos Blues (CD 16 ou 17) e no Paradise (CD 22, com desvantagem).',
      ],
    ],
    ev: [
      'Conhecido no quartel mais próximo.',
      'Conhecido nos Blues. Vivo paga 80%.',
      'Vivo paga 90%. Refaz a primeira pesquisa que falhar.',
      'Marca 2 alvos. Refaz curativo que falhou.',
      'Marca 3 alvos. Uma vez por dia, troca uma falha por sucesso.',
    ],
    fer: 'Livros variados, kit de tratamento, 3 de primeiros socorros, 2 cordas, 2 algemas, bússola ou Log Pose',
  },
  carpinteiro: {
    cols: [
      ['Navio', rep(['Pequeno', 'Médio', 'Grande', 'Enorme', 'Colossal'])],
      ['1,5 m² em', rep(['5 min', '3 min', '1 min', '6 s', '1 ação'])],
      [
        'Reparo',
        [
          '4d10+10',
          '5d10+10',
          '6d10+10',
          '8d10+20',
          '9d10+20',
          '10d10+20',
          '14d10+30',
          '15d10+30',
          '16d10+30',
          '20d10+40',
          '22d10+40',
          '24d10+40',
          '30d10+50',
        ],
      ],
    ],
    con: [
      ['Arquitetar Navio', 'Constrói navios até o tamanho da tabela.'],
      [
        'Confecção Rápida',
        'Chão, escada, parede ou ponte: CR 10 e 10 PV a cada 1,5 m². Gasta ฿ 22.000 em madeira e 3d6 kits de construção.',
      ],
      [
        'Corpo de Construtor',
        '+2 em equilíbrio, carrega o dobro, vantagem em Atletismo e, uma vez por dia, Constituição CD 10 evita uma exaustão.',
        1,
      ],
      [
        'Reparo Emergencial',
        'Reparar Estrutura CD 16, até no meio da batalha: recupera a tabela, a 20 PV por minuto. Desfaz em 2d6 dias.',
      ],
      [
        'Conserto em Madeira',
        'De 1d4 a 2d10 dias. Cada PV custa ฿ 40.000 em cedro, 100.000 em carvalho, 190.000 em cerejeira e 500.000 em Adam.',
      ],
    ],
    ev: [
      'Cedro e navio pequeno.',
      'Carvalho e navio médio. Gasta 10% menos. Faz qualquer cômodo.',
      'Cerejeira e navio grande. 20% menos, +4 nós e +1 na CR do navio. Fortifica com aço.',
      'Qualquer madeira, na metade do tempo. 30% menos, +6 nós e +2 na CR. Trabalha kairoseki.',
      'Qualquer tamanho. 50% menos, +8 nós, +3 na CR e 100 PV a mais.',
    ],
    fer: 'Livros de marcenaria, 10 plantas, serrote, martelo, kit de construção',
  },
  cientista: {
    cols: [
      ['Acerto', rep(['+1', '+1', '+2', '+2', '+3'])],
      ['Alcance', rep(['+3 m', '+6 m', '+9 m', '+12 m', '+18 m'])],
      ['Manipular', NVP.map((_, i) => `CD ${22 - i}`)],
    ],
    con: [
      [
        'Aprimorar Equipamento',
        'Dá o bônus da tabela a uma arma. ฿ 20.000 e 1d6 kits. Com 1 no dado, a arma quebra. Kairoseki ou fio especial: CD 17.',
      ],
      ['Modificar Corpo Robótico', '1 dia e ฿ 500.000 por mudança em robô ou ciborgue.'],
      [
        'Criar Equipamento',
        'Armas comuns em 1 a 8 horas, por cerca de 60% do preço. Os custos estão no Banco.',
      ],
      ['Criar Engenhoca', 'Armas com dials, de CD 18 a 23.'],
      ['Disparador de Pop Green', 'CD 15: pistola que atira sementes, e só elas.'],
      [
        'Construir Robô',
        'Beta ฿ 5 mi (CR 14, 30 PV). Alpha ฿ 25 mi (CR 16, 100 PV). Ômega ฿ 50 mi (CR 18, 210 PV). Comanda com a ação bônus.',
        1,
      ],
    ],
    ev: [
      'Armas comuns, próteses e motor de hélice.',
      'Suas armas já nascem com o bônus. Motor de calor.',
      'Robôs e kairoseki. 20% menos de custo. Motor de turbina.',
      'Submarinos. 30% menos. Controla 2 robôs.',
      'Navio que voa. 40% menos. Controla 3 robôs.',
    ],
    fer: 'Livros de engenharia, martelo, chaves mecânicas, minicomputador',
  },
  combatente: {
    cols: [
      ['PE da fúria', rep(['2', '3', '4', '5', '6'])],
      ['PV da fúria', rep(['10', '20', '30', '40', '60'])],
      ['Turnos', [...NVP.slice(0, 12).map(String), '15']],
    ],
    con: [
      [
        'Conhecimento de Combate',
        'Antes da luta, Noção de Batalha CD 15. Passou: aliados com +5 na iniciativa, 4 PE a mais, sem surpresa e com vantagem contra armadilhas a 9 m. Uma vez por descanso longo.',
      ],
      [
        'Avaliação',
        'Analisar Criatura CD 16 + Espírito dela: o mestre conta 1 dado: ND, vulnerabilidade, deslocamento ou resistência. Falhou, sorteia 2.',
      ],
      [
        'Comando Rápido',
        'Prepara e grita, CD 12: vantagem no ataque, +2 na CR, +1d6 no dano, 2 PE de volta ou 3 m a mais.',
      ],
      [
        'Fúria de Batalha',
        'Ação bônus: vida e energia da tabela. Se cair, Constituição CD 10 e fica com 1. No crítico, assusta alguém a 9 m. Inimigo colado tem desvantagem contra outros.',
        1,
      ],
    ],
    ev: [
      'Sabe tanto quanto um marinheiro treinado.',
      'Comanda 2 ao mesmo tempo. Dica de 1d8. Se falhar no preparo, tenta na próxima luta.',
      'Comanda 3. Dica de 1d10. Preparo e fúria 2 vezes.',
      'Comanda com reação ou ação bônus. Dica de 1d12, alerta +3. Tudo 3 vezes.',
      'Troca um ataque por um comando. Alerta +4. Fúria 4 vezes.',
    ],
    fer: 'Livros de estratégia, cadernos, 3 kits de primeiros socorros, kit de escalada',
  },
  cozinheiro: {
    cols: [
      ['PE no descanso', rep(['3', '4', '5', '6', '7'])],
      ['Vida no curto', rep(['1d6', '3d6', '5d6', '7d6', '8d6'])],
      ['Nutrição', ['8', '10', '12', '14', '16', '18', '20', '22', '24', '26', '28', '30', '40']],
    ],
    con: [
      [
        'Prato Vigoroso',
        'A Refeição do Chef custa ฿ 3.000 por prato e 1d6 kits de temperos. Passou no teste do dia, quem comeu ganha todos os efeitos. Falhou, escolhe 2.',
      ],
      [
        'Preparo Perfeito',
        'Uma vez por descanso longo, quem comeu escolhe: +1 na CR, tirar uma condição, refazer um ataque, 1 exaustão a menos, +3 m, +1d12 de dano, 1d6 PE ou 5 vezes a Constituição de vida.',
        1,
      ],
      [
        'Alimento Medicinal',
        'No descanso longo, 1 exaustão a menos. Doente aguenta o dobro do tempo.',
      ],
      [
        'Alimento Energético',
        'Nos descansos, a energia da tabela. Uma técnica de 1º grau por dia sai pela metade.',
      ],
      [
        'Descanso Pleno',
        'No curto, a vida da tabela a mais. Ao subir de nível, 1 ou 2 no dado de vida rola de novo.',
      ],
      [
        'Nutrição Superior',
        'Uma ação por dia recupera a vida da tabela. Caiu a 0? Uma vez por descanso longo, fica com 1.',
      ],
    ],
    ev: [
      'Os efeitos duram 6 horas.',
      '8 horas. Vantagem contra atordoamento.',
      '10 horas. Vantagem em Constituição.',
      '12 horas. Efeito ruim só começa no fim do próximo turno. Preparo Perfeito 2 vezes.',
      '24 horas. 50 de vida temporária no café da manhã. Copia qualquer receita pelo cheiro.',
    ],
    fer: 'Livros de receitas, kit de cozinha, 3 de temperos, roupa de gala',
  },
  medico: {
    cols: [
      ['Cura', rep(['1d10+10', '2d10+20', '3d10+30', '4d10+40', '6d10+60'])],
      ['Máximo por dia', rep(['30', '60', '85', '110', '180'])],
      ['Tempo', [...NVP.slice(0, 12).map((_, i) => `${15 - i} min`), '1 min']],
    ],
    con: [
      [
        'Tratar Doenças',
        'Remédio segura os sintomas por 24 horas. Para curar, CD 16 ou 18 menos a Constituição do doente, e mais 1 por dia de espera. 1d6 kits de remédios.',
      ],
      [
        'Inspeção Médica',
        '฿ 25.000 por pessoa na semana: vantagem contra doença, veneno, sangramento e queimadura.',
      ],
      [
        'Paramedicina',
        'Ação bônus, um kit e Medicina CD 17 em quem caiu. Passou: levanta com metade da vida por 1 minuto. Falhou: 50 de vida temporária, ainda desacordado.',
        1,
      ],
      [
        'Tratar Ferimentos',
        'Cura os dados da tabela no tempo dela, com concentração. Um kit de remédios e um de tratamento.',
      ],
      [
        'Controle de Doenças',
        'Estuda uma doença ou veneno (CD 16) e depois faz 5 doses de cura (CD 18) ou uma nuvem curativa de 6 m (CD 22).',
      ],
      ['Feridas Brutais', 'Cirurgia CD 13 a 18, de 1 a 7 horas, ฿ 75.000 a 125.000.'],
    ],
    ev: [
      'Trata sintomas, venenos e feridas leves.',
      'Opera feridas graves e implanta próteses.',
      'Opera feridas críticas.',
      'Opera feridas mortais.',
      'Três vezes por dia, trata em 1 ação.',
    ],
    fer: 'Livros de medicina, kit de remédios, 2 de tratamento, 3 de primeiros socorros',
  },
  musico: {
    cols: [
      ['Inspiração', rep(['d4', 'd6', 'd8', 'd10', 'd12'])],
      ['CD da música', rep(['13', '15', '17', '19', '20'])],
      ['Bis', NVP.map(String)],
    ],
    con: [
      [
        'Alma de Artista',
        'Imune a Letárgico e Sonolento, toca de tudo e tem vantagem para ouvir. Se alguém resistir à sua música, CD 15 e ele testa de novo.',
      ],
      [
        'Showman',
        'Cada pessoa na plateia vale 1 ponto, até 100 por semana. 20: 2 PE para alguém. 50: refaz um teste. 100: levanta quem caiu, com 1 PV.',
      ],
      [
        'Repertório Encantador',
        'Com uma ação por turno, a 3 m, Espírito para resistir: Paz, Sedução, Herói, Confusão, Distração, Dança e Desrespeito. Usos por descanso longo iguais ao Bis.',
      ],
      [
        'Inspiração',
        'Ação bônus: um dado da tabela para alguém a 9 m somar em qualquer jogada nos próximos 10 minutos. Usos iguais ao nível.',
        1,
      ],
      ['Espetáculo', 'Por até 1 hora, a música atrai ou afasta quem você escolher a 18 m.'],
    ],
    ev: [
      'Chama atenção de quem entende.',
      'Músicas a 6 m. Metade da inspiração volta no descanso curto.',
      'Músicas a 9 m. Metade delas volta no descanso curto.',
      'Músicas a 12 m, com a ação bônus.',
      'Músicas a 15 m. Refazer um teste custa 25 pontos.',
    ],
    fer: 'Livros de canto, partituras, um instrumento e peças',
  },
  navegador: {
    cols: [
      ['Desconto', rep(['15%', '20%', '25%', '30%', '35%'])],
      ['Prevê em', rep(['Blues', 'Blues', 'Paradise', 'Novo Mundo', 'Calm Belt'])],
      [
        'Mapa',
        [
          'CD 20',
          'CD 19',
          'CD 18',
          'CD 17',
          'CD 16',
          'CD 15',
          'CD 17',
          'CD 16',
          'CD 15',
          'CD 17',
          'CD 16',
          'CD 15',
          'CD 15',
        ],
      ],
    ],
    con: [
      [
        'Sempre Informado',
        'Conhecimento Mundial CD 15: reconhece gente famosa, ou consegue o desconto da tabela.',
      ],
      [
        'Navegação',
        'Só quem navega evita que toda viagem dê errado. CD e número de testes mudam com o mar.',
      ],
      [
        'Mente Afiada',
        '+1 em Sabedoria, com máximo de 22. Sempre sabe o norte e a hora, e lembra tudo dos últimos 30 dias.',
        1,
      ],
      ['Previsão Marítima', 'Espera 1d4 dias e ganha vantagem na viagem inteira.'],
      ['Criar Mapa', 'Com o mapa pronto, a próxima viagem leva metade do tempo e não pede testes.'],
    ],
    ev: [
      'Viaja, com dificuldade.',
      'Quando falha, rola 2 vezes o que acontece e escolhe.',
      'Tenta despistar pirata, Marinha, bicho alado e Rei dos Mares.',
      'Reduz pela metade o dano de maremoto, redemoinho e tufão.',
      'Uma vez por viagem, troca falha por sucesso.',
    ],
    fer: 'Livros de astronomia, bússola ou Log Pose, compasso, balestilha, astrolábio',
  },
};
PRO2.timoneiro = {
  ...PRO2.navegador,
  con: [
    [
      'Combate Marítimo',
      'No leme, 5 manobras por dia: cavalgar a corrente, investir contra outro navio, impulso de 1 minuto e surfe, que dá desvantagem em todo tiro contra vocês.',
    ],
    [
      'Manobrar Desastres',
      'Navegação para cortar pela metade o dano de maremoto, redemoinho e tufão. Mestre: nada se passar, metade se falhar.',
    ],
    [
      'Braço de Timoneiro',
      '+2 em disputas de Força, treinado e com vantagem em Atletismo, e carrega o dobro.',
    ],
    PRO2.navegador.con[0],
    PRO2.navegador.con[1],
  ],
  fer: PRO2.navegador.fer,
};
export const SEMP: Par[] = [
  ['Ajudante Perfeito', 'Ajuda qualquer perícia de ofício com +5. 3 vezes por dia.'],
  ['Aprimoramento Pessoal', '+1 em uma habilidade no nível 16 e outro no 19.'],
  ['Foco Objetivo', 'Treina 4 perícias à escolha.'],
  ['Parceiro de Treino', 'O treino de um amigo sem tutor leva metade do tempo.'],
  ['Tempo Livre', 'Cobre até 5 funções do navio sem atrapalhar os treinos.'],
];
export const TEMPO: [string, string, string, number][] = [
  ['Amador', '2 meses', '2 semanas', 10000],
  ['Profissional', '4 meses', '1 mês', 100000],
  ['Especialista', '6 meses', '2 meses', 500000],
];
/* ---------- banco de preços ---------- */
export type Bq = [n: string, p: number, r: 'c' | 'i' | 'r' | 'm' | '', x: string];
export const RAR: Record<string, string> = {
  c: 'Comum',
  i: 'Incomum',
  r: 'Raro',
  m: 'Mercado Negro',
  '': '',
};
export const BANCO: [string, string, Bq[]][] = [
  [
    'Munição',
    'grenade',
    [
      ['Munição esférica', 500, 'c', '1d6 de concussão. Pistola e mosquete'],
      ['Munição perfurante', 2000, 'c', '1d8 perfurante. Pistola e mosquete'],
      [
        'Munição de kairoseki',
        1000000,
        '',
        '1d8. Em usuário, corta os poderes e deixa Enfraquecido',
      ],
      ['Flecha', 500, 'c', '1d6 perfurante'],
      ['Dardo', 200, 'c', '1 de dano. Para a zarabatana'],
      ['Bola de chumbo', 15000, '', '3d10 de concussão. Canhão e bazuca'],
      ['Bola explosiva', 32000, '', '3d10 + 2d6 de fogo, a 6 m'],
      [
        'Dinamite',
        25000,
        '',
        'Arremessa a 6 m: 3d6, Destreza CD 15 para metade. Cada banana junto soma 1d6 e 1,5 m, até 10d6',
      ],
      ['Pacote de pólvora', 20000, 'i', 'Um tiro de canhão'],
    ],
  ],
  [
    'Kits e ferramentas',
    'toolbox',
    [
      ['Ferramentas de ofício, Amador', 20000, 'c', 'Tudo para o primeiro grau'],
      ['Ferramentas de ofício, Profissional', 40000, 'c', 'Tudo para o segundo grau'],
      ['Ferramentas de ofício, Especialista', 60000, 'i', 'Tudo para o terceiro grau'],
      ['Ferramentas de ofício, Mestre', 80000, 'i', 'Tudo para o quarto grau'],
      ['Ferramentas de ofício, Grão-Mestre', 125000, 'r', 'Tudo para o último grau'],
      ['Kit de chaves', 10000, 'c', 'Chaves para montar e desmontar'],
      ['Kit de construção', 3000, 'c', 'Pregos, parafusos e lixas'],
      ['Kit de cozinha', 60000, 'c', 'Facas e panelas'],
      ['Kit de temperos', 15000, 'c', 'Especiarias'],
      ['Kit de disfarce', 45000, 'r', 'Roupas, perucas e um adereço. Só para quem sabe usar'],
      ['Kit de escalada', 30000, 'i', 'Ancorado, você cai no máximo 7,5 m'],
      ['Kit para abrir cadeado', 15000, 'r', '10 usos. Só para quem sabe usar'],
      ['Kit de pesquisa', 60000, 'r', 'Uso único. Química e biologia'],
      ['Kit de primeiros socorros', 10000, 'c', 'Uso único. Levanta alguém com 1 PV'],
      ['Kit de remédios', 12500, 'i', 'Remédios básicos'],
      ['Kit de tratamento', 30000, 'i', 'Seringas, agulhas e linha de sutura'],
      ['Kit de venenos', 50000, '', 'Criar, aplicar e tratar venenos'],
      ['Kit de herbalismo', 50000, '', 'Achar plantas e fazer remédio e antídoto'],
      ['Kit de falsificação', 0, 'm', 'Custa 20% do valor do original'],
      ['Livro de ofício, Amador', 10000, 'c', 'Ensina o primeiro grau de um ofício'],
      ['Livro de ofício, Profissional', 100000, 'i', 'Ensina o segundo grau'],
      ['Livro de ofício, Especialista', 500000, 'r', 'Ensina o terceiro grau'],
    ],
  ],
  [
    'Equipamento',
    'backpack',
    [
      ['Escudo de ferro', 50000, '', '+2 na CR. Aguenta 100 de dano'],
      ['Algemas', 5000, 'i', 'Nas mãos, Incapacitado. Nos pés, Pesado'],
      ['Algemas de kairoseki', 2000000, 'm', 'O mesmo, e mais Enfraquecido em usuário'],
      ['Rede de kairoseki', 3000000, 'm', 'Arremessa a 6 m: Enfraquecido e Impedido'],
      ['Rede de pesca', 1500, 'c', 'Arremessa a 6 m: Impedido'],
      ['Grilhões de transporte', 15000, 'i', 'Prende braços, cintura e pernas'],
      ['Mochila pequena', 10000, 'c', '30 kg'],
      ['Mochila média', 15000, 'c', '60 kg'],
      ['Mochila grande', 20000, 'i', '100 kg'],
      ['Cantil', 2000, 'c', '2 litros'],
      ['Corda, 15 m', 1500, 'c', 'Aguenta quase tudo'],
      ['Corrente, 1 m', 1200, 'c', 'Elos de metal'],
      ['Lanterna', 800, 'c', 'Cone de 4 m, a pilha'],
      ['Ganchos de escalada', 10000, 'r', 'Sobe qualquer parede sem teste'],
      ['Roupa de mergulho', 15000, 'r', 'Para explorar o fundo'],
      ['Tanque de mergulho', 35000, 'r', '1 hora de ar'],
      ['Bomba de oxigênio', 50000, 'r', 'Uma recarga do tanque'],
      ['Óculos de visão noturna', 85000, 'm', 'Enxerga onde ninguém enxerga'],
      ['Instrumento musical', 10000, 'c', 'De ฿ 10.000 a 15.000'],
      ['Vara de pescar', 8000, 'c', 'Linha, boia e anzol'],
      ['Chapa de aço', 8000, 'i', 'Para construção'],
      ['Lingote de metal', 6000, 'c', '1 kg'],
      ['Tábua de madeira', 2200, 'c', 'Para construção'],
      ['Sela', 28000, 'c', 'Couro, com rédeas'],
    ],
  ],
  [
    'Den-Den Mushi e navegação',
    'compass',
    [
      ['Den-Den Mushi', 50000, 'c', 'Fala com qualquer outro conhecido'],
      ['Den-Den Mushi bebê', 50000, 'r', 'Cabe na mão. Só na mesma ilha'],
      ['Den-Den Mushi alto-falante', 32000, 'c', 'Avisos para a praça inteira'],
      ['Den-Den Mushi câmera', 40000, 'i', 'Tira e cospe a foto'],
      ['Den-Den Mushi fone', 20000, 'r', 'Evita que grampeiem a ligação'],
      ['Den-Den Mushi preto', 120000, 'm', 'Do tamanho de um relógio, para agentes'],
      [
        'Den-Den Mushi branco',
        600000,
        'm',
        'Grampeia, ou protege de grampo. Crime para quem não é do Governo',
      ],
      ['Log Pose', 50000, 'c', 'Aponta para a próxima ilha depois de 1 a 7 dias'],
      [
        'Log Pose de 3 agulhas',
        500000,
        'i',
        'Para o Novo Mundo. A agulha quieta é a ilha mais segura',
      ],
      ['Eternal Pose', 300000, 'r', 'Aponta sempre para a mesma ilha'],
      ['Vivre Card', 2000000, 'r', 'Anda na direção de uma pessoa'],
    ],
  ],
  [
    'Roupas e utensílios',
    'chest-armor',
    [
      ['Roupa especial', 40000, 'i', 'Para deserto, neve ou montanha: sem exaustão pelo clima'],
      ['Roupa de gala', 400000, 'i', 'Para entrar onde não te chamariam'],
      ['Asa-delta', 260000, 'r', '9 m de voo com vento a favor'],
      ['Baú', 12000, 'c', 'Com cadeado resistente'],
      ['Cofre', 60000, 'i', 'Dá trabalho para qualquer ladrão'],
      ['Caixa de maquiagem', 5000, 'c', 'Também serve para a Makeup Armor'],
    ],
  ],
  [
    'Consumíveis',
    'potion-ball',
    [
      ['Ampola de anestesia', 80000, 'i', 'Para cirurgia'],
      ['Antídoto', 40000, 'c', 'Contra venenos comuns'],
      ['Bastão de fumaça', 10000, 'c', 'Nuvem de 6 m'],
      ['Frasco de ácido', 20000, 'r', 'Arremessa a 6 m: 3d8 de ácido'],
      ['Gás do sono', 80000, 'm', 'Cresce até 9 m em 1 minuto. Constituição ou Sonolento'],
      ['Gás inflamável', 150000, 'r', 'Cresce até 9 m. Com faísca, 3d6 de fogo'],
      [
        'Veneno básico, dose',
        80000,
        'm',
        'Cobre uma lâmina ou 3 munições por 1 minuto. Constituição CD 10 ou Envenenado',
      ],
      ['Ração militar', 8000, 'i', '20 de vida temporária e alimenta o dia todo'],
      ['Ração de viagem', 2000, 'c', 'Um dia sem fome'],
      ['Ração para animais', 800, 'c', 'Um dia'],
      ['Combustível de máquina', 4000, 'i', 'Dura 10 dias'],
      ['Núcleo de energia', 500000, 'r', '100 Pontos de Tecnologia para um Raid Suit'],
      ['Iscas de peixe, 20', 200, 'c', ''],
      ['Pilhas', 200, 'c', ''],
      ['Tabaco', 1000, 'c', ''],
      ['Tubo de ensaio', 500, 'i', ''],
    ],
  ],
  [
    'Comida e hospedagem',
    'meal',
    [
      ['Diária esquálida', 1000, '', 'Quarto'],
      ['Diária pobre', 3000, '', 'Quarto'],
      ['Diária modesta', 5000, '', 'Quarto'],
      ['Diária confortável', 10000, '', 'Quarto'],
      ['Diária rica', 25000, '', 'Quarto'],
      ['Diária aristocrática', 40000, '', 'Quarto'],
      ['Refeição na taverna', 1000, 'c', ''],
      ['Banquete, por pessoa', 10000, '', ''],
      ['Pedaço de carne', 800, '', ''],
      ['Pão', 80, '', ''],
      ['Queijo', 60, '', ''],
      ['Saquê, jarra', 1800, '', ''],
      ['Saquê fino, garrafa', 5000, '', ''],
      ['Vinho, caneca', 500, '', ''],
      ['Vinho, garrafa', 2000, '', ''],
      ['Vinho, jarra', 5000, '', ''],
    ],
  ],
  [
    'Estilo de vida, por dia',
    'person',
    [
      ['Miserável', 0, '', 'Sem teto e sem lei'],
      ['Esquálido', 2000, '', 'Goteira, doença e briga'],
      ['Pobre', 5000, '', 'Quarto de cortiço e comida simples'],
      ['Modesto', 10000, '', 'Limpo e simples. Equipamento em ordem'],
      ['Confortável', 20000, '', 'Casa pequena em bairro bom'],
      ['Rico', 70000, '', 'Casa grande e alguns empregados'],
      ['Aristocrático', 100000, '', 'O melhor da cidade, e a intriga que vem junto'],
    ],
  ],
  [
    'Montarias e veículos',
    'horse-head',
    [
      ['Burro ou mula', 300000, '', '12 m, 210 kg'],
      ['Camelo', 1000000, '', '15 m, 240 kg'],
      ['Cavalo de montaria', 2000000, '', '18 m, 220 kg'],
      ['Cavalo pesado', 1000000, '', '12 m, 270 kg'],
      ['Elefante', 6000000, '', '12 m, 660 kg'],
      ['Bote', 160000, '', '210 kg, na correnteza'],
      ['Barco', 200000, '', '240 kg, na correnteza'],
      ['Barco a remo', 240000, '', '220 kg, correnteza e mais 2 nós'],
      ['Carroça', 30000, '', '100 kg'],
      ['Carruagem', 80000, '', '300 kg'],
      ['Trenó', 2000, '', '150 kg'],
      ['Alforje', 15000, '', '4 kg'],
      ['Freio e rédea', 10000, '', ''],
    ],
  ],
];
/** Feito pelo cientista: custo de material e CD. */
export const FORJA: [string, number, number, string?][] = [
  ['Adaga ou kunai', 12000, 13],
  ['Bazuca ou canhão', 210000, 17],
  ['Bola de chumbo', 9000, 13],
  ['Bola explosiva', 19200, 15],
  ['Kanabo', 36000, 14],
  ['Daito katana', 48000, 16],
  ['Dinamite', 11000, 13],
  ['Escopeta', 90000, 18],
  ['Espada montante', 90000, 16],
  ['Escudo de ferro', 30000, 14],
  ['Flecha ou shuriken', 300, 13],
  ['Foice', 30000, 16],
  ['Katana', 42000, 14],
  ['Kogatana', 18000, 13],
  ['Lança ou tridente', 42000, 16],
  ['Lançador de arpão', 180000, 19],
  ['Luva de espinhos', 12000, 13],
  ['Machado', 33000, 14],
  ['Machado grande', 54000, 16],
  ['Mangual', 18000, 17],
  ['Martelo de guerra', 48000, 15],
  ['Metralhadora', 228000, 18],
  ['Mosquete', 60000, 18],
  ['Munição esférica', 300, 13],
  ['Munição perfurante', 1200, 14],
  ['Nodachi', 60000, 16],
  ['Pistola', 42000, 16],
  ['Rapieira', 42000, 14],
  ['Sabre', 42000, 14],
  ['Shikomizue', 45000, 14],
  ['Burn Bazooka', 500000, 23, '2 Breath e 1 Flame Dial, 2 dias'],
  ['Burn Blade', 150000, 20, '1 Flame Dial, 8 horas'],
  ['Clima-Tact', 90000, 23, '7 dials diferentes, 5 dias'],
  ['Cool Shooter', 450000, 21, '1 Water, 1 Cool e 2 Frozen Dial, 2 dias'],
  ['Cutter Shell', 250000, 21, '2 Axe Dial, 1 dia'],
  ['Eisen Whip', 180000, 19, '1 Eisen Dial, 2 dias'],
  ['Flash Gun', 150000, 21, '1 Flash Dial, 8 horas'],
  ['Heat Javelin', 120000, 20, '1 Heat Dial, 2 dias'],
  ['Jet Board', 80000, 20, '1 Jet Dial, 8 horas'],
  ['Jet Gauntlet', 75000, 18, '1 Jet Dial, 8 horas'],
  ['Jet Ski', 47000, 22, '2 Jet Dial, 8 horas'],
  ['Kabuto', 70000, 23, '1 Breath Dial, 3 dias'],
  ['Milky Arrow', 3000, 19, '1 Milk Dial, 30 minutos'],
];
