/**
 * Os dados da ficha Vácuo: lugares, carreiras, talentos, tabelas e equipamento. Mecânicas
 * descritas com palavras próprias; nada é copiado do livro.
 */
export const ATTRIBUTES = [
  ['for', 'Força', 'Músculo e resistência. É também a sua Vida.'],
  ['agi', 'Agilidade', 'Corpo rápido e mão firme.'],
  ['per', 'Perspicácia', 'Atenção, raciocínio e sangue-frio.'],
  ['emp', 'Empatia', 'Ler e mover as pessoas.'],
] as const;
export type AttributeId = (typeof ATTRIBUTES)[number][0];

export const SKILLS = [
  ['maquinario', 'Maquinário Pesado', 'for'],
  ['corpo', 'Combate Corpo a Corpo', 'for'],
  ['resistencia', 'Resistência', 'for'],
  ['distancia', 'Combate à Distância', 'agi'],
  ['mobilidade', 'Mobilidade', 'agi'],
  ['pilotagem', 'Pilotagem', 'agi'],
  ['observacao', 'Observação', 'per'],
  ['sobrevivencia', 'Sobrevivência', 'per'],
  ['tecnologia', 'Tecnologia', 'per'],
  ['comando', 'Comando', 'emp'],
  ['manipulacao', 'Manipulação', 'emp'],
  ['medicina', 'Ajuda Médica', 'emp'],
] as const;
export type SkillId = (typeof SKILLS)[number][0];

export interface Career {
  name: string;
  attribute: AttributeId;
  skills: readonly SkillId[];
  talents: readonly string[];
  summary: string;
  goals: readonly string[];
  gear: readonly string[];
  /** O dinheiro inicial é um dado vezes 10 vezes isto. */
  money: number;
}

export const PLACES: Record<string, { name: string; when: string; text: string }> = {
  cargueiro: {
    name: 'Cargueiro',
    when: 'rota longa',
    text: 'Quarenta milhões de toneladas, sete pessoas e um desvio de rota que ninguém pediu.',
  },
  colonia: {
    name: 'Colônia',
    when: 'ano 12 da fundação',
    text: 'Cento e cinquenta famílias, vento o ano inteiro e uma torre que fabrica o céu.',
  },
  fuzileiros: {
    name: 'Fuzileiros',
    when: 'em missão',
    text: 'Queda livre, capacete com câmera e uma ordem que diz “contenção”.',
  },
  estacao: {
    name: 'Estação',
    when: 'órbita alta',
    text: 'Corredor branco, lâmpada que pisca e um setor lacrado por manutenção desde sempre.',
  },
  prisao: {
    name: 'Prisão mineral',
    when: 'pena perpétua',
    text: 'Fornalha, cabeça raspada e nenhuma arma em todo o planeta.',
  },
  alem: {
    name: 'Além do mapa',
    when: 'sem registro',
    text: 'Uma estrela sem nome, uma ruína com luz e a chance de ficar rico.',
  },
  gelo: {
    name: 'Mundo gelado',
    when: 'noite de seis meses',
    text: 'Dois quilômetros de gelo, uma sonda parada e algo que o calor acordou.',
  },
  oceano: {
    name: 'Estação submersa',
    when: 'a 4.000 metros',
    text: 'Escuro, pressão e uma batida ritmada do lado de fora do casco.',
  },
  laboratorio: {
    name: 'Laboratório',
    when: 'nível 4 de biossegurança',
    text: 'Tudo limpo demais, e uma cela de vidro aberta por dentro.',
  },
  cruzeiro: {
    name: 'Cruzeiro de luxo',
    when: 'viagem inaugural',
    text: 'Três mil passageiros dormindo, música no saguão e nenhum tripulante à vista.',
  },
  naufragio: {
    name: 'Naufrágio',
    when: 'à deriva há 57 anos',
    text: 'Sem luz, sem ar em metade dos conveses e com o diário de bordo rasgado.',
  },
  ninho: {
    name: 'Ninho',
    when: 'tarde demais',
    text: 'As paredes respiram. A colônia continua aqui, só que presa nelas.',
  },
};

export const CAREERS: readonly Career[] = [
  {
    name: 'Fuzileiro',
    attribute: 'for',
    skills: ['corpo', 'resistencia', 'distancia'],
    talents: ['Conversa de quartel', 'Descarga total', 'Passar do limite'],
    summary: 'Desce primeiro e pergunta na volta.',
    goals: [
      'Você quer sair vivo, e já decidiu quem não vai.',
      'Prove que não foi culpa sua da outra vez.',
      'Alguém aqui desertou. Descubra quem.',
    ],
    gear: ['Fuzil de pulso', 'Colete de combate', 'Lanterna', 'Baralho'],
    money: 4,
  },
  {
    name: 'Xerife',
    attribute: 'per',
    skills: ['observacao', 'distancia', 'manipulacao'],
    talents: ['Autoridade', 'Investigar', 'Dominar'],
    summary: 'A lei onde não tem fórum.',
    goals: [
      'Há um foragido neste lugar.',
      'A empresa pagou você uma vez. Não pode sair daqui sabendo disso.',
      'Proteja os fracos, custe o que custar.',
    ],
    gear: ['Revólver', 'Cassetete elétrico', 'Rádio', 'Lanterna'],
    money: 10,
  },
  {
    name: 'Agente da empresa',
    attribute: 'per',
    skills: ['tecnologia', 'observacao', 'manipulacao'],
    talents: ['Astúcia', 'Segurança pessoal', 'Assumir o controle'],
    summary: 'O terno que decide quem volta.',
    goals: [
      'Traga a amostra. A tripulação é opcional.',
      'Encontre a prova de fraude e venda para quem pagar mais.',
      'Mantenha todos ignorando o real motivo da viagem.',
    ],
    gear: ['Pistola compacta', 'Terno', 'Cartão de acesso', 'Câmera'],
    money: 30,
  },
  {
    name: 'Criança',
    attribute: 'agi',
    skills: ['mobilidade', 'sobrevivencia', 'observacao'],
    talents: ['Ninguém me vê', 'Esquivar', 'Ligeira'],
    summary: 'Conhece os dutos melhor que o mapa.',
    goals: [
      'Você viu algo e ninguém acreditou.',
      'Achou uma coisa e escondeu.',
      'Encontre a sua família.',
    ],
    gear: ['Lanterna', 'Estilingue', 'Mochila pequena'],
    money: 0,
  },
  {
    name: 'Médico',
    attribute: 'emp',
    skills: ['mobilidade', 'observacao', 'medicina'],
    talents: ['Presença calma', 'Compaixão', 'Cirurgia de campo'],
    summary: 'Todo mundo confia nele até a primeira autópsia.',
    goals: [
      'Você está tomando do próprio estoque.',
      'Um deles está doente. Conte ou não.',
      'Encontre a cura, mesmo que alguém precise ficar doente.',
    ],
    gear: ['Kit médico', 'Injetor de estimulante', 'Jaleco'],
    money: 10,
  },
  {
    name: 'Oficial',
    attribute: 'emp',
    skills: ['distancia', 'comando', 'manipulacao'],
    talents: ['Liderar em campo', 'Influência', 'Patente'],
    summary: 'Alguém tem que decidir. Azar o dele.',
    goals: [
      'Traga a nave de volta. Só a nave.',
      'Você esconde um erro que matou gente.',
      'Não obedeça a próxima ordem.',
    ],
    gear: ['Pistola de serviço', 'Uniforme', 'Rádio', 'Relógio'],
    money: 20,
  },
  {
    name: 'Piloto',
    attribute: 'agi',
    skills: ['pilotagem', 'distancia', 'tecnologia'],
    talents: ['Pé na tábua', 'Na palma da mão', 'Imprudente'],
    summary: 'Só fica calmo com as mãos no comando.',
    goals: [
      'Ninguém pilota a sua nave.',
      'Você deve dinheiro a quem não perdoa.',
      'Pouse onde mandaram, sem dizer o porquê.',
    ],
    gear: ['Pistola de serviço', 'Óculos escuros', 'Comunicador'],
    money: 10,
  },
  {
    name: 'Operário',
    attribute: 'for',
    skills: ['maquinario', 'resistencia', 'corpo'],
    talents: ['Trabalho longo', 'Casca grossa', 'Garra'],
    summary: 'Conserta tudo e recebe a menor parte.',
    goals: [
      'Você quer a sua parte inteira.',
      'Sabotou uma peça para ganhar hora extra. Ela está falhando agora.',
      'Organize a turma contra a empresa.',
    ],
    gear: ['Maçarico', 'Chave pesada', 'Rádio', 'Bebida forte'],
    money: 4,
  },
  {
    name: 'Cientista',
    attribute: 'per',
    skills: ['observacao', 'sobrevivencia', 'tecnologia'],
    talents: ['Análise', 'Descoberta', 'Curiosidade'],
    summary: 'Quer chegar mais perto. Mais um pouco.',
    goals: [
      'Leve uma viva.',
      'Você já viu isso antes e não contou.',
      'O nome na descoberta será o seu.',
    ],
    gear: ['Detector portátil', 'Câmera', 'Tubo de amostra', 'Jaleco'],
    money: 10,
  },
  {
    name: 'Minerador',
    attribute: 'for',
    skills: ['maquinario', 'sobrevivencia', 'resistencia'],
    talents: ['Casca grossa', 'Trabalho longo', 'Mula de carga'],
    summary: 'Fala pouco e escuta a rocha.',
    goals: [
      'Você achou um veio e não registrou.',
      'O seu irmão sumiu neste túnel.',
      'Ninguém desce para o nível seis.',
    ],
    gear: ['Broca de mão', 'Capacete com luz', 'Corda'],
    money: 4,
  },
  {
    name: 'Contrabandista',
    attribute: 'emp',
    skills: ['manipulacao', 'pilotagem', 'mobilidade'],
    talents: ['Astúcia', 'Na palma da mão', 'Vista grossa'],
    summary: 'Tem um fundo falso e uma desculpa boa.',
    goals: [
      'A caixa 14 não pode ser aberta.',
      'O comprador está neste lugar.',
      'Venda o segredo da tripulação.',
    ],
    gear: ['Pistola compacta', 'Documento falso', 'Comunicador'],
    money: 20,
  },
  {
    name: 'Repórter',
    attribute: 'emp',
    skills: ['observacao', 'manipulacao', 'tecnologia'],
    talents: ['Curiosidade', 'Investigar', 'Ninguém me vê'],
    summary: 'A história que ninguém vai publicar.',
    goals: [
      'Grave tudo. A gravação vale mais que você.',
      'A fonte está na tripulação.',
      'Prove que a empresa sabia.',
    ],
    gear: ['Câmera', 'Gravador', 'Credencial vencida'],
    money: 4,
  },
];

/** Nome e o que faz. */
export const TALENTS: readonly (readonly [string, string])[] = [
  [
    'Conversa de quartel',
    'Uma vez por turno longo, uma conversa baixa o Estresse de todos perto em 1 a mais.',
  ],
  [
    'Descarga total',
    'Quando o pânico vier atirando, você continua atirando em vez de largar tudo.',
  ],
  ['Passar do limite', 'Force duas vezes o mesmo teste de Força. O segundo custa 1 de Vida.'],
  ['Autoridade', 'Use Perspicácia no lugar de Empatia para dar ordem.'],
  ['Investigar', 'Um teste na cena faz uma pergunta que o jogo precisa responder.'],
  ['Dominar', 'Use Agilidade no lugar de Força para agarrar e desarmar.'],
  ['Astúcia', 'Blefe: +2 em Manipulação quando mente com um pouco de verdade.'],
  ['Segurança pessoal', 'Force um teste para outra pessoa levar o golpe por você.'],
  ['Assumir o controle', 'Use Perspicácia no lugar de Empatia para manipular.'],
  ['Ninguém me vê', '+2 em Mobilidade para se esconder.'],
  ['Esquivar', '+2 em Mobilidade para sair da frente.'],
  ['Ligeira', 'Passa por duto e fresta sem gastar ação lenta.'],
  ['Presença calma', 'Use Ajuda Médica no lugar de Comando para acalmar.'],
  ['Compaixão', 'Pode forçar duas vezes o teste para salvar alguém.'],
  ['Cirurgia de campo', '+2 em Ajuda Médica contra ferimento que mata.'],
  ['Liderar em campo', 'Dar ordem no combate é ação rápida.'],
  ['Influência', '+2 em Manipulação com quem respeita farda ou cargo.'],
  ['Patente', 'Uma vez por sessão, a ordem é obedecida sem teste.'],
  ['Pé na tábua', '+2 em Pilotagem numa perseguição.'],
  ['Na palma da mão', '+2 em Pilotagem com a nave que é sua.'],
  ['Imprudente', 'Pode forçar duas vezes um teste de Pilotagem.'],
  ['Trabalho longo', 'Aguenta um turno longo acordado sem ficar exausto.'],
  ['Casca grossa', 'Tira 1 do primeiro dado de ferimento crítico, no mínimo 1.'],
  ['Garra', 'Uma vez por turno longo, ignora um pânico.'],
  ['Análise', 'Um teste diz como a criatura caça, dorme ou morre.'],
  ['Descoberta', 'Entender algo novo baixa o seu Estresse em 1.'],
  ['Curiosidade', '+2 em Observação com o que nunca viu.'],
  ['Vista grossa', 'Quem revista você não acha a coisa pequena que escondeu.'],
  ['Dedo no gatilho', 'Sacar a arma não gasta ação.'],
  ['Durão', 'Mais 2 de Vida.'],
  ['Nervos de aço', 'Tira 2 de todo teste de pânico.'],
  ['Mula de carga', 'Carrega o dobro.'],
  ['Furtivo', '+2 em Mobilidade para andar sem barulho.'],
  ['Guarda-costas', 'Leva o golpe no lugar de quem está perto.'],
  ['Fala mansa', '+2 em Comando para acalmar pânico.'],
  ['Artilheiro', '+1 em Combate à Distância com arma pesada.'],
  ['Especialista em armas', '+1 em Combate à Distância com a arma escolhida.'],
  ['Resistente à radiação', 'Rola um dado a menos quando a radiação sobe.'],
  ['Mecânico', '+2 em Maquinário Pesado para consertar nave ou veículo.'],
  ['Bom de ouvido', 'Ninguém o pega de surpresa pelas costas.'],
  ['Gambiarra', 'Faz uma peça com o que tem à mão.'],
  ['Zero gravidade', '+2 em Mobilidade sem peso.'],
  ['Colega fiel', 'Perto do camarada, o Estresse baixa 1 a mais.'],
];

/** O que cada sucesso a mais pode render. */
export const STUNTS: Record<SkillId, readonly string[]> = {
  corpo: [
    'Mais 1 de dano',
    'Derruba ou empurra o alvo',
    'Tira a arma da mão dele',
    'Agarra',
    'Troca de iniciativa com ele',
  ],
  maquinario: [
    'Termina na metade do tempo',
    'Faz sem barulho',
    'Fica melhor do que era',
    'Quebra de um jeito que ninguém conserta',
  ],
  resistencia: [
    'Ajuda um colega a aguentar',
    'Não precisa rolar de novo tão cedo',
    'Impressiona quem viu',
  ],
  distancia: [
    'Mais 1 de dano',
    'Prende o alvo atrás da cobertura',
    'Derruba ou empurra',
    'Acerta a arma dele',
    'Troca de iniciativa com ele',
  ],
  mobilidade: ['Leva um colega junto', 'Chega antes de todos', 'Não deixa rastro'],
  pilotagem: ['Ganha distância', 'Poupa combustível', 'Pousa onde não dava'],
  observacao: [
    'Está vindo para cá?',
    'São mais?',
    'Como passo por isso?',
    'O que está fora do lugar?',
  ],
  sobrevivencia: ['Serve para mais gente', 'Gasta menos', 'Aprende algo do lugar'],
  tecnologia: [
    'Descobre algo a mais',
    'Ninguém percebe',
    'Na metade do tempo',
    'Mostra a outro como se faz',
  ],
  comando: ['O próximo teste do colega ganha +1', 'Vale para mais uma pessoa'],
  manipulacao: [
    'Ele faz mais do que você pediu',
    'Não pede nada em troca',
    'Passa a respeitar você',
  ],
  medicina: ['Recupera 1 a mais', 'Gasta menos material', 'Ele levanta já andando'],
};

export interface PanicResult {
  /** O menor total que dá este resultado. */
  from: number;
  name: string;
  text: string;
  /** Quanto o Estresse muda. */
  stress: number;
  /** Continua valendo até o pânico passar. */
  lasts: boolean;
  /** O que acontece com quem está perto. */
  others: string;
}

export const PANIC: readonly PanicResult[] = [
  { from: 1, name: 'Segurou', text: 'Por pouco. Respira.', stress: 0, lasts: false, others: '' },
  {
    from: 7,
    name: 'Tique nervoso',
    text: 'A mão treme e todo mundo viu.',
    stress: 1,
    lasts: false,
    others: 'Quem está perto sobe 1 de Estresse.',
  },
  {
    from: 8,
    name: 'Tremedeira',
    text: '−2 em tudo que usa Agilidade até o pânico passar.',
    stress: 0,
    lasts: true,
    others: '',
  },
  {
    from: 9,
    name: 'Largou',
    text: 'Solta a arma ou algo importante. O mestre escolhe.',
    stress: 1,
    lasts: false,
    others: '',
  },
  {
    from: 10,
    name: 'Congelou',
    text: 'Perde a próxima ação.',
    stress: 1,
    lasts: false,
    others: 'Quem está perto sobe 1 de Estresse.',
  },
  {
    from: 11,
    name: 'Procura cobertura',
    text: 'Foge do perigo para o canto mais próximo e perde a próxima ação.',
    stress: -1,
    lasts: false,
    others: 'Quem está perto sobe 1 de Estresse.',
  },
  {
    from: 12,
    name: 'Grita',
    text: 'Perde a próxima ação gritando.',
    stress: -1,
    lasts: false,
    others: 'Quem ouve faz um teste de pânico.',
  },
  {
    from: 13,
    name: 'Corre',
    text: 'Foge sem olhar para trás até o pânico passar.',
    stress: -1,
    lasts: true,
    others: 'Quem vê faz um teste de pânico.',
  },
  {
    from: 14,
    name: 'Ataca',
    text: 'Avança em quem estiver mais perto, amigo ou não, até o pânico passar.',
    stress: 0,
    lasts: true,
    others: 'Quem vê faz um teste de pânico.',
  },
  {
    from: 15,
    name: 'Apagou',
    text: 'Cai no chão e não responde até o pânico passar.',
    stress: 0,
    lasts: true,
    others: '',
  },
];

export interface Injury {
  /** Os dois dados, o primeiro na dezena. */
  roll: number;
  name: string;
  text: string;
  /** Em quanto tempo mata; vazio, não mata. */
  kills: string;
  days: number;
}

export const INJURIES: readonly Injury[] = [
  { roll: 11, name: 'Sem ar', text: 'Perde a próxima ação.', kills: '', days: 0 },
  {
    roll: 12,
    name: 'Tonto',
    text: 'Perde a próxima ação e deixa cair o que segura.',
    kills: '',
    days: 0,
  },
  { roll: 13, name: 'Dor que cega', text: '−2 em tudo até o fim da cena.', kills: '', days: 0 },
  { roll: 14, name: 'Dedo do pé quebrado', text: '−1 em Mobilidade.', kills: '', days: 3 },
  { roll: 15, name: 'Dedos quebrados', text: '−1 em tudo que usa a mão.', kills: '', days: 4 },
  { roll: 16, name: 'Orelha rasgada', text: '−1 em Observação.', kills: '', days: 5 },
  { roll: 21, name: 'Dente no chão', text: '−1 em Manipulação.', kills: '', days: 2 },
  { roll: 22, name: 'Costela trincada', text: '−2 em Mobilidade.', kills: '', days: 6 },
  {
    roll: 23,
    name: 'Olho fechado',
    text: '−2 em Combate à Distância e Observação.',
    kills: '',
    days: 5,
  },
  { roll: 24, name: 'Tornozelo torcido', text: 'Não corre.', kills: '', days: 5 },
  { roll: 25, name: 'Ombro deslocado', text: 'Um braço fica inútil.', kills: '', days: 6 },
  { roll: 26, name: 'Queimadura', text: '−1 em tudo que usa Agilidade.', kills: '', days: 7 },
  { roll: 31, name: 'Perna furada', text: 'Correr vira ação lenta.', kills: '', days: 8 },
  { roll: 32, name: 'Braço cortado', text: '−2 em Combate Corpo a Corpo.', kills: '', days: 7 },
  { roll: 33, name: 'Nariz esmagado', text: '−1 em Empatia inteira.', kills: '', days: 6 },
  {
    roll: 34,
    name: 'Rim atingido',
    text: 'Resistência para cada esforço, ou 1 de dano.',
    kills: '',
    days: 10,
  },
  { roll: 35, name: 'Concussão', text: '−2 em Perspicácia inteira.', kills: '', days: 8 },
  { roll: 36, name: 'Mão esmagada', text: 'Não usa arma de duas mãos.', kills: '', days: 14 },
  { roll: 41, name: 'Braço quebrado', text: 'Um braço inútil.', kills: '', days: 18 },
  { roll: 42, name: 'Perna quebrada', text: 'Só se arrasta.', kills: '', days: 20 },
  { roll: 43, name: 'Pé destruído', text: 'Só se arrasta. Pode ficar assim.', kills: '', days: 30 },
  { roll: 44, name: 'Joelho estourado', text: 'Só se arrasta.', kills: '', days: 25 },
  {
    roll: 45,
    name: 'Sangramento no braço',
    text: '1 de dano por minuto até estancar.',
    kills: 'um turno longo',
    days: 8,
  },
  {
    roll: 46,
    name: 'Sangramento na perna',
    text: '1 de dano por minuto até estancar. Não corre.',
    kills: 'um turno longo',
    days: 9,
  },
  { roll: 51, name: 'Pulmão furado', text: 'Não corre nem fala alto.', kills: 'um dia', days: 12 },
  {
    roll: 52,
    name: 'Intestino aberto',
    text: 'Infecção certa sem limpeza.',
    kills: 'um dia',
    days: 15,
  },
  {
    roll: 53,
    name: 'Estômago furado',
    text: '1 de dano por hora.',
    kills: 'um turno longo',
    days: 14,
  },
  {
    roll: 54,
    name: 'Braço decepado',
    text: 'Um braço a menos.',
    kills: 'alguns minutos',
    days: 25,
  },
  {
    roll: 55,
    name: 'Perna decepada',
    text: 'Uma perna a menos.',
    kills: 'alguns minutos',
    days: 30,
  },
  { roll: 56, name: 'Coluna atingida', text: 'Não sente as pernas.', kills: '', days: 60 },
  {
    roll: 61,
    name: 'Artéria do braço',
    text: 'Desmaia a cada esforço.',
    kills: 'alguns minutos',
    days: 14,
  },
  {
    roll: 62,
    name: 'Artéria da perna',
    text: 'Desmaia a cada esforço.',
    kills: 'poucos segundos',
    days: 16,
  },
  {
    roll: 63,
    name: 'Garganta cortada',
    text: 'Não fala. Sangra muito.',
    kills: 'poucos segundos',
    days: 18,
  },
  {
    roll: 64,
    name: 'Peito aberto',
    text: 'O coração aparece.',
    kills: 'poucos segundos',
    days: 30,
  },
  { roll: 65, name: 'Crânio partido', text: 'Morte.', kills: 'na hora', days: 0 },
  {
    roll: 66,
    name: 'Atravessado',
    text: 'Morte. Dá tempo de uma frase.',
    kills: 'na hora',
    days: 0,
  },
];

/** Trauma, o que o dispara e o efeito. */
export const TRAUMAS: readonly (readonly [string, string, string])[] = [
  ['Fobia', 'A coisa que o apavorou', 'Perto dela, Estresse +1.'],
  ['Bebida', 'Fim do turno, tensão', 'Sem beber, não baixa Estresse.'],
  ['Pesadelo', 'Dormir', 'Teste de Empatia para o sono valer.'],
  ['Vazio', 'Ficar só', 'Perde 1 de Estresse a menos ao descansar.'],
  ['Remédio', 'Dor, insônia', 'Precisa de uma dose por dia.'],
  ['Apagão', 'Alguém falar do que houve', 'Falta um pedaço da memória. O mestre sabe qual.'],
];

export interface Weapon {
  name: string;
  skill: 'corpo' | 'distancia';
  bonus: number;
  damage: number;
  range: string;
  reloads: number;
  weight: number;
  text: string;
  automatic: boolean;
}

export const WEAPONS: readonly Weapon[] = [
  {
    name: 'Faca',
    skill: 'corpo',
    bonus: 0,
    damage: 2,
    range: 'encostado',
    reloads: 0,
    weight: 0.5,
    text: '',
    automatic: false,
  },
  {
    name: 'Chave pesada',
    skill: 'corpo',
    bonus: 1,
    damage: 1,
    range: 'encostado',
    reloads: 0,
    weight: 1,
    text: '',
    automatic: false,
  },
  {
    name: 'Pé de cabra',
    skill: 'corpo',
    bonus: 1,
    damage: 1,
    range: 'encostado',
    reloads: 0,
    weight: 1,
    text: '+2 para abrir porta',
    automatic: false,
  },
  {
    name: 'Machado de incêndio',
    skill: 'corpo',
    bonus: 0,
    damage: 3,
    range: 'encostado',
    reloads: 0,
    weight: 1,
    text: '',
    automatic: false,
  },
  {
    name: 'Cassetete elétrico',
    skill: 'corpo',
    bonus: 0,
    damage: 1,
    range: 'encostado',
    reloads: 0,
    weight: 0.5,
    text: 'Resistência ou desmaia',
    automatic: false,
  },
  {
    name: 'Broca de mão',
    skill: 'corpo',
    bonus: 0,
    damage: 2,
    range: 'encostado',
    reloads: 0,
    weight: 1,
    text: 'Fura metal. Barulho',
    automatic: false,
  },
  {
    name: 'Pistola compacta',
    skill: 'distancia',
    bonus: 1,
    damage: 1,
    range: 'curto',
    reloads: 3,
    weight: 0.5,
    text: '',
    automatic: false,
  },
  {
    name: 'Pistola de serviço',
    skill: 'distancia',
    bonus: 2,
    damage: 1,
    range: 'medio',
    reloads: 3,
    weight: 0.5,
    text: '',
    automatic: false,
  },
  {
    name: 'Revólver',
    skill: 'distancia',
    bonus: 1,
    damage: 2,
    range: 'medio',
    reloads: 3,
    weight: 1,
    text: '',
    automatic: false,
  },
  {
    name: 'Espingarda',
    skill: 'distancia',
    bonus: 2,
    damage: 3,
    range: 'curto',
    reloads: 3,
    weight: 1,
    text: 'Fraca contra blindagem',
    automatic: false,
  },
  {
    name: 'Submetralhadora',
    skill: 'distancia',
    bonus: 1,
    damage: 1,
    range: 'medio',
    reloads: 3,
    weight: 1,
    text: '',
    automatic: true,
  },
  {
    name: 'Fuzil de pulso',
    skill: 'distancia',
    bonus: 1,
    damage: 2,
    range: 'longo',
    reloads: 3,
    weight: 1,
    text: 'Fura blindagem',
    automatic: true,
  },
  {
    name: 'Fuzil de precisão',
    skill: 'distancia',
    bonus: 2,
    damage: 2,
    range: 'extremo',
    reloads: 3,
    weight: 1,
    text: 'Fura blindagem',
    automatic: false,
  },
  {
    name: 'Metralhadora com arnês',
    skill: 'distancia',
    bonus: 3,
    damage: 3,
    range: 'longo',
    reloads: 3,
    weight: 3,
    text: 'Fura blindagem. Ocupa as duas mãos',
    automatic: true,
  },
  {
    name: 'Lança-chamas',
    skill: 'distancia',
    bonus: 0,
    damage: 4,
    range: 'curto',
    reloads: 3,
    weight: 1,
    text: 'Põe fogo no alvo',
    automatic: false,
  },
  {
    name: 'Maçarico',
    skill: 'distancia',
    bonus: 0,
    damage: 2,
    range: 'encostado',
    reloads: 3,
    weight: 1,
    text: 'Queima. +2 para soldar porta',
    automatic: false,
  },
  {
    name: 'Arpão de carga',
    skill: 'distancia',
    bonus: 1,
    damage: 2,
    range: 'curto',
    reloads: 1,
    weight: 1,
    text: 'Prende com cabo',
    automatic: false,
  },
  {
    name: 'Granada',
    skill: 'distancia',
    bonus: 1,
    damage: 5,
    range: 'medio',
    reloads: 1,
    weight: 0.5,
    text: 'Pega quem está perto',
    automatic: false,
  },
  {
    name: 'Estilingue',
    skill: 'distancia',
    bonus: 0,
    damage: 1,
    range: 'curto',
    reloads: 0,
    weight: 0,
    text: 'Distrai',
    automatic: false,
  },
];

export interface Gear {
  name: string;
  weight: number;
  armor: number;
  text: string;
}

export const GEAR: readonly Gear[] = [
  { name: 'Colete de combate', weight: 1, armor: 6, text: 'Barulhento' },
  { name: 'Colete leve', weight: 0.5, armor: 2, text: 'Some embaixo da roupa' },
  { name: 'Traje espacial', weight: 1, armor: 2, text: 'Ar 5. −1 em Mobilidade' },
  { name: 'Traje pesado de pressão', weight: 2, armor: 5, text: 'Ar 4. −2 em Mobilidade' },
  { name: 'Jaqueta de couro', weight: 0.5, armor: 1, text: '' },
  { name: 'Detector portátil', weight: 1, armor: 0, text: 'Vê o que se mexe. Energia 4' },
  { name: 'Lanterna', weight: 0.5, armor: 0, text: 'Energia 5' },
  { name: 'Kit médico', weight: 1, armor: 0, text: '+2 em Ajuda Médica' },
  {
    name: 'Injetor de estimulante',
    weight: 0.5,
    armor: 0,
    text: 'Levanta quem caiu, com 1 de Vida. Estresse +1',
  },
  { name: 'Calmante', weight: 0, armor: 0, text: 'Baixa todo o Estresse e deixa lento' },
  { name: 'Rádio', weight: 0.5, armor: 0, text: '' },
  { name: 'Câmera', weight: 0.5, armor: 0, text: '' },
  { name: 'Ferramentas', weight: 1, armor: 0, text: '+1 em Maquinário Pesado' },
  { name: 'Diagnóstico de sistema', weight: 1, armor: 0, text: '+2 em Tecnologia' },
  { name: 'Corda e gancho', weight: 1, armor: 0, text: '' },
  { name: 'Sinalizador', weight: 0, armor: 0, text: 'Luz por um turno' },
  { name: 'Ração, três dias', weight: 0.5, armor: 0, text: 'Comida +3' },
  { name: 'Cantil', weight: 0.5, armor: 0, text: 'Água +3' },
  { name: 'Garrafa de ar', weight: 0.5, armor: 0, text: 'Ar +5' },
  { name: 'Bateria', weight: 0.5, armor: 0, text: 'Energia +5' },
  { name: 'Cartão de acesso', weight: 0, armor: 0, text: '' },
  { name: 'Bebida forte', weight: 0.5, armor: 0, text: 'Um gole baixa 1 de Estresse. Vicia' },
  { name: 'Tubo de amostra', weight: 0.5, armor: 0, text: 'Vazio, por enquanto' },
];

export const KEEPSAKES: readonly string[] = [
  'Foto dobrada da filha',
  'Boné da primeira nave',
  'Isqueiro que não acende',
  'Medalha que não era sua',
  'Gato, de verdade',
  'Fita com a voz de alguém',
  'Carta que não abriu',
  'Dado viciado',
  'Terço',
  'Planta num pote',
];
export const LOOKS: readonly string[] = [
  'Cicatriz no queixo',
  'Cabelo raspado',
  'Olheira funda',
  'Tatuagem de âncora',
  'Sempre de boné',
  'Mão queimada',
];
export const MANNERS: readonly string[] = [
  'Ri na hora errada',
  'Conta tudo',
  'Não dorme sem luz',
  'Obedece demais',
  'Discute com o computador',
  'Fala pouco e olha muito',
];
export const ORIGINS: readonly string[] = [
  'Terra',
  'Lua',
  'Uma colônia agrícola',
  'Estação de órbita alta',
  'Nasceu em trânsito',
];
export const FIRST_NAMES: readonly string[] = [
  'Dallan',
  'Rui',
  'Kaito',
  'Marek',
  'Osei',
  'Tomás',
  'Ivo',
  'Bento',
  'Ines',
  'Noor',
  'Petra',
  'Yara',
  'Odete',
  'Mirela',
  'Sun',
  'Celeste',
];
export const LAST_NAMES: readonly string[] = [
  'Vance',
  'Okoro',
  'Lindqvist',
  'Prado',
  'Hayashi',
  'Moss',
  'Teles',
  'Kovac',
  'Brandt',
  'Queiroz',
];

export const SESSION_QUESTIONS: readonly string[] = [
  'Participei da sessão até o fim',
  'Arrisquei a vida pela minha meta',
  'Desafiei o meu rival',
  'Arrisquei algo pelo meu camarada',
  'Ganhei algum dinheiro',
  'Enfrentei algo que não era humano',
  'Parei um pânico, meu ou de alguém',
  'Fiz algo de que vão falar',
];

/** Um defeito que um impacto pode causar na nave. */
export const BREAKDOWNS: readonly (readonly [string, string])[] = [
  ['Luz de emergência', 'Tudo no escuro. −1 em Observação a bordo.'],
  ['Gravidade falhou', 'Tudo flutua. Mobilidade para se mexer.'],
  ['Vazamento de ar', 'Um compartimento perde ar. Feche a porta, com ou sem alguém.'],
  ['Sensor cego', 'Ninguém vê o que está lá fora.'],
  ['Computador reiniciando', 'Três turnos sem resposta. Ou com respostas erradas.'],
  ['Combustível vazando', 'Perde 1 de combustível por turno longo.'],
  ['Portas travadas', 'Maquinário Pesado para abrir cada uma.'],
  ['Fogo a bordo', 'Se espalha a cada turno.'],
  ['Motor engasgado', 'Pilotagem com −2.'],
  ['Cápsula queimada', 'Uma cápsula de sono a menos. Contem quantos são.'],
  ['Reator instável', 'Radiação +1 por turno na casa de máquinas.'],
  ['Reator em colapso', 'Dois dados de turnos até explodir.'],
];

export interface ShipModel {
  name: string;
  hull: number;
  armor: number;
  engine: number;
  sensor: number;
  pods: number;
  fuel: number;
  rooms: readonly string[];
  size: string;
  cargo: string;
  computer: string;
}

export const SHIP_MODELS: readonly ShipModel[] = [
  {
    name: 'Rebocador comercial',
    hull: 8,
    armor: 4,
    engine: -1,
    sensor: 0,
    pods: 7,
    fuel: 5,
    rooms: ['Cápsulas de sono', 'Enfermaria', 'Cozinha', 'Bote de fuga', 'Terminal do computador'],
    size: '240 metros',
    cargo: 'Milhões de toneladas',
    computer: 'ECO',
  },
  {
    name: 'Cargueiro leve',
    hull: 5,
    armor: 2,
    engine: 1,
    sensor: 0,
    pods: 5,
    fuel: 4,
    rooms: ['Porão de carga', 'Cápsulas de sono', 'Guincho'],
    size: '70 metros',
    cargo: '400 toneladas',
    computer: 'TINA',
  },
  {
    name: 'Transporte de tropa',
    hull: 9,
    armor: 7,
    engine: 1,
    sensor: 2,
    pods: 12,
    fuel: 5,
    rooms: ['Arsenal', 'Hangar', 'Cápsulas de sono', 'Enfermaria', 'Terminal do computador'],
    size: '390 metros',
    cargo: 'Dois módulos e um caminhão',
    computer: 'BASTIÃO',
  },
  {
    name: 'Nave de exploração',
    hull: 6,
    armor: 3,
    engine: 1,
    sensor: 3,
    pods: 10,
    fuel: 6,
    rooms: ['Laboratório', 'Cápsulas de sono', 'Hangar', 'Enfermaria', 'Terminal do computador'],
    size: '120 metros',
    cargo: 'Laboratório móvel',
    computer: 'ARIADNE',
  },
  {
    name: 'Módulo de pouso',
    hull: 3,
    armor: 2,
    engine: 2,
    sensor: 1,
    pods: 8,
    fuel: 2,
    rooms: [],
    size: '25 metros',
    cargo: 'Um veículo',
    computer: 'Sem nome',
  },
  {
    name: 'Bote de fuga',
    hull: 2,
    armor: 1,
    engine: 0,
    sensor: 0,
    pods: 1,
    fuel: 1,
    rooms: ['Cápsulas de sono'],
    size: '9 metros',
    cargo: 'Nada',
    computer: 'Sem nome',
  },
];

/** Campo, nome, e o que acontece com defeito e desligado. */
export const SHIP_SYSTEMS: readonly (readonly [string, string, string, string])[] = [
  [
    'sis_reator',
    'Reator',
    'Oscila. Radiação +1 por turno na casa de máquinas.',
    'A nave inteira na bateria. Um turno longo de luz.',
  ],
  ['sis_motor', 'Motor', 'Pilotagem com −2.', 'À deriva.'],
  [
    'sis_suporte',
    'Suporte de vida',
    'O ar baixa 1 a cada turno longo.',
    'O ar baixa 1 a cada turno.',
  ],
  [
    'sis_computador',
    'Computador',
    'Responde com atraso, e às vezes errado.',
    'Portas, cápsulas e rota só no manual.',
  ],
  ['sis_sensores', 'Sensores', 'Vê vulto, não vê distância.', 'Cega.'],
  ['sis_comunicacao', 'Comunicação', 'Só estática e meia frase.', 'Ninguém vai ouvir.'],
  ['sis_gravidade', 'Gravidade', 'Falha de repente. Mobilidade para não cair.', 'Tudo flutua.'],
  ['sis_portas', 'Portas', 'Uma em cada três não abre.', 'Travadas. Maquinário Pesado para abrir.'],
];
