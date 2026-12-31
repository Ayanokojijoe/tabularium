/* Descrições completas, com outras palavras. OP RPG 1.4: personalidade, treinos e raças. */
export type Par = [string, string];
/* ---------- individualidades, p. 159 a 163 ---------- */
export const IND2: Record<string, string> = {
  Acrobata:
    'Cresceu pendurado em alguma coisa: circo, mastro ou telhado. Vantagem em testes de Destreza (Acrobacia).',
  'Álter Ego Heroico':
    'Você tem uma identidade secreta e um traje. Vestido de herói, vantagem na iniciativa, e se cair por último na ordem, passa a ser o primeiro. Em troca, ninguém pode descobrir quem está por baixo.',
  'Ambição do Rei':
    'Vontade fora do comum. Sob muita pressão, solta o Haki do Rei sem querer e pode apagar todo mundo em volta, inclusive amigos. Só controla quando ganhar o primeiro Ponto de Ambição. O mestre precisa deixar.',
  'Aparência Inofensiva':
    'Pequeno, fraco ou fofo demais para dar medo. +5 para acertar quem não desconfia de você, uma vez por pessoa e só com quem nunca te viu lutar. Baixa o preconceito em 1 nível. −2 em Intimidação.',
  'Armadura de Músculos':
    'Corpo treinado para apanhar. Na CR, você troca a Destreza pela Força, mesmo que outra característica já use dois modificadores.',
  Atleta:
    'Bom em qualquer esporte, e talvez famoso em um. Vantagem em testes de Força (Atletismo).',
  'Aura Assassina':
    'Tem algo errado em você, e todo mundo sente. +2 em Intimidação. Quem for hostil e agir contra você testa Espírito CD 15: se falhar, a primeira jogada dele tem desvantagem.',
  'Audição Aguçada':
    'Ouve cochicho do outro lado da parede. Vantagem em Percepção quando depende de ouvir.',
  'Beleza Natural':
    'Chama atenção sem esforço. Preconceito 1 nível menor e +2 em Persuasão com quem puder te ver.',
  'Bom Senso': 'Quando você estiver para fazer uma grande besteira, o mestre avisa antes.',
  'Comandante Inato':
    'Põe ordem no caos sem ninguém notar. Com você presente, os aliados têm +2 na iniciativa. Uma vez por dia, escolha um companheiro para agir primeiro.',
  'Controle de Multidões':
    'Sabe acender ou acalmar uma praça. +2 nos testes de Espírito para mexer com muita gente de uma vez.',
  Coragem: 'Difícil de assustar. +2 para resistir a Intimidação e a medo.',
  'Corpo Fechado':
    'Fogo e corte parecem pegar menos em você. +2 para resistir a sangramento e queimadura.',
  'Corpo Vigoroso': 'Saúde de ferro. Ao subir de nível, pode rolar de novo o dado de vida.',
  Determinação: 'Nada te faz largar o seu sonho: nem ameaça, nem perda, nem conversa bonita.',
  Emotivo:
    'Chora com história triste, e por isso confiam em você. +2 em testes de Espírito com gente amiga.',
  'Empatia com Animais':
    'Bicho não foge nem te ataca se ninguém provocar. Com Espírito CD 15, um animal selvagem tenta te avisar de perigo por perto.',
  'Faro Aguçado':
    'Segue um cheiro por quilômetros, até a chuva apagar. Vantagem em Percepção pelo olfato.',
  'Físico Perfeito': 'Sara sem deixar marca. Seu descanso curto leva 30 minutos.',
  Frieza:
    'Perde um braço e continua raciocinando. Vantagem para resistir a Provocação, e você nunca fica Enfurecido.',
  'Haki da Observação Inato':
    'Nasceu sentindo os outros. Fora da luta, usa Perceber Presença. A Observação vira o seu Haki principal e já desperta com 2 Pontos de Ambição.',
  'Homem das Dunas':
    'Criado no deserto. Lá, +1 em testes, resistências, acerto e dano, e descansos na metade do tempo.',
  'Homem das Montanhas':
    'Criado nas alturas. Lá, +1 em testes, resistências, acerto e dano, e descansos na metade do tempo.',
  'Homem das Neves':
    'Criado no gelo. Lá, +1 em testes, resistências, acerto e dano, e descansos na metade do tempo.',
  'Homem das Selvas':
    'Criado na mata fechada. Lá, +1 em testes, resistências, acerto e dano, e descansos na metade do tempo.',
  'Homem do Campo':
    'Criado na roça, com bicho e plantação. Lá, +1 em testes, resistências, acerto e dano, e descansos na metade do tempo.',
  'Homem dos Mares':
    'Foi pescador ou marujo antes de tudo isso. No mar, +1 em testes, resistências, acerto e dano, e descansos na metade do tempo.',
  Imunidade:
    'Nunca pega doença sozinho. Contra as forçadas, soma a proficiência e mais 2 na resistência de Constituição.',
  Indomável:
    'Ninguém te prende. Corrente, agarrão ou algema: na hora em que tentam, você pode usar a reação para atacar.',
  'Instintos Animais':
    'Com Intuição CD 15, sabe se um inimigo à vista é mais fraco, igual ou mais forte. Também sente de onde vem quem quer te atacar a até 18 m.',
  Invisibilidade:
    'Não some de verdade, só ninguém repara. Fora da luta, vale enquanto ficar parado. Soma a proficiência e mais 2 em Furtividade.',
  Lábia: 'Convence os outros de que o céu é verde. Soma a proficiência e mais 2 em Enganação.',
  Negativo:
    'Já esperava o pior, então nada te derruba. Imune a Apaixonado, Empoderado, Enfeitiçado, Enfurecido, Letárgico, Paralisado e Sonolento.',
  'Olhos de Águia': 'Lê letra miúda do outro lado do porto. Vantagem em Percepção pela visão.',
  'Pau-Para-Toda-Obra':
    'Já trabalhou com tudo um pouco. Ganha 2 ofícios auxiliares como Amador, menos arqueólogo. Eles melhoram junto com o principal, até Veterano, e os livros deles levam metade do tempo.',
  Perceptivo: 'Nota o que ninguém nota. Nunca fica Surpreso.',
  'Preparação Para a Batalha':
    'Você tem uma mania: amarrar a bandana, acender o cigarro. Com uma ação bônus, por 1 minuto, pode dar dano máximo em um ataque ou técnica. Volta depois de um descanso.',
  'Recuperação Espantosa':
    'O resto do bando está de cama, e você, comendo. Descanso longo em 4 horas, ou em 8 horas tirando 1 exaustão a mais.',
  'Resistência a Venenos':
    'O corpo já se acostumou. Soma a proficiência e mais 2 na resistência de Constituição contra veneno.',
  'Resistência ao Álcool': 'Bebe e continua de pé. Vantagem para não ficar Bêbado.',
  'Resistência ao Calor':
    'Não fica Desidratado por causa do clima e tem resistência a dano de fogo.',
  'Resistência ao Frio':
    'Não fica Hipotérmico por causa do clima e tem resistência a dano de frio.',
  Sensitivo: 'Sente o que os outros sentem. Vantagem em todos os testes de Intuição.',
  'Senso de Direção Impecável':
    'Tem uma bússola na cabeça: sempre sabe o norte e o caminho de volta.',
  Sorte: 'Uma vez por dia, refaz qualquer jogada que tenha caído em 1.',
  'Tesouro Precioso':
    'Um objeto sem valor para os outros e sem preço para você. Com ele, +1 em acerto, testes e resistências, e mais 1 quando for para protegê-lo. Se ele for danificado na sua frente, Espírito CD 18 ou fica Atordoado. Se for destruído, você ganha o defeito Temerário.',
  'Versatilidade Superior': 'Aprende de tudo. Escolha 2 perícias quaisquer para treinar.',
  'Voz de Todas as Coisas':
    'Às vezes você ouve a intenção de bichos, pedras e escritas antigas. Não entende as palavras, só o sentimento de quem as deixou.',
  Zombador:
    'Tudo vira piada, ainda mais na briga. +2 em Provocação, e duas vezes por dia pode provocar com a ação bônus.',
};
/* ---------- defeitos, p. 164 a 167 ---------- */
export const DEF2: Record<string, string> = {
  Amnésia:
    'As coisas somem da sua cabeça, até as importantes. Desvantagem em todo teste de Sabedoria.',
  Analfabeto:
    'Nunca te ensinaram a ler. Falha em tudo que dependa de leitura e tem −1 em Sabedoria. Dá para aprender durante a campanha.',
  'Audição Ruim': 'Hein? Desvantagem em testes que dependam de ouvir.',
  Cego: 'Não enxerga, e aprendeu a viver com o resto. Desvantagem em testes e resistências que dependam da visão.',
  Churriado:
    'Pode treinar o quanto quiser, força não é com você. Desvantagem em testes e resistências de Força.',
  Cleptomaníaco:
    'Pega o que não precisa e não devolve. Se segurar a vontade, −1 em tudo até roubar o que queria.',
  Compulsivo:
    'Tem um hábito que precisa repetir. Se ignorar, fica sem ação bônus até fazer. −2 em Investigação.',
  Convencido: 'Toda conversa acaba em você. −2 em Atuação.',
  'Coração Mole': 'Não aguenta ver ninguém sofrer. Desvantagem para atacar quem te dá pena.',
  Curioso:
    'Existe um assunto que te puxa pelo nariz. Se deixar o mistério de lado, −1 em todos os testes de habilidade.',
  Dependente: 'Sozinho, você desmonta. Sem nenhum aliado à vista, −1 em todas as jogadas.',
  Distraído: '−2 em Intuição, Percepção, História e Investigação. Do que a gente estava falando?',
  'Dívida de Jogo':
    'Deve uma fortuna para gente poderosa. A qualquer momento, em qualquer ilha, pode aparecer um cobrador.',
  'Dupla Personalidade':
    'São dois aí dentro, e um não lembra do outro. Escolha o gatilho da troca. Com uma no controle, −2 em tudo. Com a outra, +1 em tudo.',
  'Falta de Sorte':
    'Uma vez por dia, o mestre transforma um acerto em falha, seu ou dos outros, desde que atrapalhe você.',
  Fantasioso:
    'Acha que é o que não é. Se alguém disser o contrário, você fica Enfurecido e parte para cima.',
  'Fúria Incontrolável':
    'Qualquer coisa te tira do sério. Desvantagem para resistir a Provocação, e ninguém consegue te acalmar na conversa.',
  Ganancioso:
    'Ouviu falar em dinheiro, foi. Se recusar ou perder a chance, −1 em todas as jogadas por 1d6 dias.',
  Hipocondríaco:
    'Falaram de uma doença que você não conhece? Constituição CD 16 depois do descanso longo, ou sente os sintomas por 1d4 dias.',
  Ignorante: 'Já sabe tudo o que precisa. Nunca aprende outro ofício além do principal.',
  Ingênuo: 'Acredita. Desvantagem em Intuição, a não ser que a mentira seja absurda.',
  'Linhagem Demoníaca':
    'Você descende de alguém que o mundo odeia. Quem odeia essa pessoa e descobre te trata com preconceito severo.',
  'Má Fama':
    'Seu nome chega antes de você, e chega mal. −2 em Persuasão. Pode começar com uma alcunha ruim.',
  Medroso: 'Grita, treme e mesmo assim às vezes resolve. É sempre o último na iniciativa.',
  Megalomaníaco:
    'Nasceu para vencer, segundo você. Nunca recusa desafio, não se rende e não foge. −2 em Persuasão.',
  Mentiroso: 'Mente tanto que já não acreditam. −2 em Enganação.',
  Monstruoso:
    'Sua cara assusta criança e adulto. Ganha preconceito, ou sobe 1 nível o que já tem. Roupa certa esconde.',
  Mudo: 'Não fala. Falha em tudo que dependa da voz, mas pode usar sinais.',
  Narcisista: 'Só rende arrumado. Sujo ou desarrumado, −1 nos testes de Sabedoria.',
  'Orgulho Cego':
    'Insulto a você ou aos seus não passa em branco. Falha sempre ao resistir a Provocação.',
  Obsessivo:
    'Você quer uma coisa, e quer demais. Se a ignorar, −1 em todos os testes até voltar a persegui-la. −2 em Intuição.',
  'Olfato Ruim': 'Comida estragada, incêndio, tanto faz. Desvantagem em Percepção pelo olfato.',
  Paranoico:
    'Não confia nem no próprio bando. Antes de qualquer descanso, precisa de 2 horas para se convencer de que está seguro.',
  'Rosto Debochado': 'Sua cara irrita. Quando tanto faz em quem bater, os inimigos batem em você.',
  'Sedutor Incorrigível':
    'Tenta conquistar qualquer pessoa que faça o seu tipo, sem ser bom nisso. Perto dela, −1 em todos os testes.',
  'Senso de Direção Ruim':
    'Se perde em corredor reto. Fora da luta, ao ir de um lugar a outro, role 1d6: com 3 ou menos, vai parar a até 500 m dali. Acompanhado, role duas vezes e escolha.',
  'Sinceridade Excessiva': 'Quando tenta mentir, dá para ver na cara. Desvantagem em Enganação.',
  'Só com Tutor': 'Sozinho, nada entra na cabeça. Só faz treinamento com alguém ensinando.',
  'Sem Ânimo':
    'O desânimo bate na pior hora. Em todo encontro com inimigos, o seu primeiro ataque tem desvantagem, mesmo que você tivesse vantagem.',
  Sonâmbulo:
    'Anda, fala e até briga dormindo. No fim de cada descanso, Constituição CD 10 ou o descanso longo não valeu.',
  Sonolência: 'Pode dormir a qualquer momento, menos no meio da briga. Quase sempre.',
  Sósia: 'Você é a cara de outra pessoa, e ela aprontou. Confusão garantida.',
  Surdo: 'Não ouve nada. Falha em testes que dependam da audição.',
  Temerário: 'Não mede o perigo: compra briga com quem é forte demais e corre risco sem precisar.',
  Timidez: 'Gente é difícil. −2 em Atuação.',
  Trapalhão:
    'Tirou 1 no ataque? Além de errar, o mestre escolhe: acerta você ou um aliado (até 5 de dano), larga a arma ou cai.',
  Fobia:
    'Uma coisa do passado ainda te trava. Diante dela, Espírito CD 15 ou −1 em todos os testes por 1 minuto.',
  Vício:
    'Precisa de algo todo dia, nem que seja açúcar. Um dia sem: desvantagem na iniciativa. Dois: descanso curto não vale. Três: o longo também não. Sempre, −2 nas resistências de Constituição.',
  'Visão Ruim': 'Sem os óculos, tudo é borrão. Desvantagem em testes que dependam da visão.',
  'Voz Fina': 'Ameaça com voz de brinquedo. Desvantagem em Intimidação com quem te ouvir.',
};
/** As que pedem um detalhe só seu. */
export const PEDE: Record<string, string> = {
  'Álter Ego Heroico': 'Nome e traje do herói',
  'Preparação Para a Batalha': 'Qual é a mania?',
  'Tesouro Precioso': 'Que objeto é?',
  Determinação: 'O que te move?',
  Compulsivo: 'O que você precisa repetir?',
  Curioso: 'Qual assunto?',
  'Dívida de Jogo': 'Quanto deve, e para quem?',
  'Dupla Personalidade': 'Quem é a outra, e qual o gatilho?',
  Fantasioso: 'O que você acha que é?',
  'Linhagem Demoníaca': 'Descende de quem?',
  'Má Fama': 'Qual a alcunha?',
  Obsessivo: 'Obcecado por quê?',
  Fobia: 'Medo de quê?',
  Vício: 'Viciado em quê?',
  Sósia: 'Parecido com quem?',
  Cego: 'Como aconteceu?',
  Atleta: 'Qual esporte?',
  Mudo: 'Como se comunica?',
};
/* ---------- códigos, p. 168 ---------- */
export const COD2: Record<string, string> = {
  Gratidão:
    'Quem salva a sua vida, ou a de alguém querido, ganha um desejo seu, desde que não vá contra o que você acredita.',
  Família:
    'De sangue ou não. Você segue as regras da casa, nunca fere os seus e persegue sem descanso quem os ferir.',
  Honestidade:
    'Não rouba, não trapaceia, não mente e respeita a lei do lugar. E não deixa o bando fazer isso sem um motivo muito bom.',
  Redenção: 'Não ataca sem precisar e não mata. Quem se rende vive, e quem cai fica caído.',
  Conduta: 'Ordem do capitão ou de quem te contratou se cumpre. Mandou parar, parou.',
  Caçador:
    'Nunca mata filhote nem fêmea prenhe, nunca larga a presa abatida e sempre escolhe o oponente que parece mais perigoso.',
  Cavalheiro: 'Nunca bate em uma mulher, nem para se defender, e atende sempre que uma pede ajuda.',
  Combate: 'Não ataca quem não pode se defender nem luta do lado que está em maioria covarde.',
  Líder:
    'Protege quem está sob os seus cuidados. Se existe regra no bando, é você quem a faz valer.',
  Lutador: 'Nunca recusa duelo. Se perder, treina e volta para vencer.',
  Orgulho: 'Não foge e não aceita ser chamado de covarde, mesmo contra alguém muito mais forte.',
  Profissional:
    'Pediram o seu ofício, você faz. Se não podem pagar, aceita qualquer coisa ou inventa uma desculpa.',
  Protetor: 'Não consegue assistir a gente indefesa apanhando: criança, idoso, bicho ou ferido.',
  Heróis: 'Cumpre o que promete, protege os mais fracos e nunca nega um pedido de ajuda.',
};
export const CODXP: { q: Par[]; r: Par[] } = {
  q: [
    ['Proteger muitas pessoas', '100 a 500'],
    ['Pelo bem do grupo', '100 a 2.000'],
    ['Salvar a vida de alguém', '500 a 2.000'],
    ['Salvar a própria vida', '1.000 a 3.000'],
    ['Ganho próprio', '4.000 a 5.000'],
    ['Sem motivo', '4.500 a 5.000'],
  ],
  r: [
    ['Situação comum', '100 a 1.000'],
    ['Atrapalhou o grupo', '500 a 1.500'],
    ['Atrapalhou você', '1.000 a 2.000'],
    ['Enfrentou um amigo', '3.000 a 4.000'],
    ['Grupo em risco de vida', '2.000 a 4.000'],
    ['Sua vida em risco', '4.000 a 5.000'],
  ],
};
/* ---------- caminhos, p. 158 ---------- */
export const CAM2: Record<string, string> = {
  cc: 'Você quer ver, aprender ou entender alguma coisa, e só faz sentido com gente do lado. Depende dos amigos e gosta disso.',
  lc: 'Você quer viver em paz ou fazer o mundo mais leve, junto dos seus. Liderar ou seguir tanto faz.',
  pc: 'Você quer o topo: um título, um trono, uma vingança. E quer chegar lá com o bando inteiro.',
  cf: 'Você quer descobrir algo com as próprias mãos. Pode ter aliados, mas não precisa deles.',
  lf: 'Você quer ser livre e basta. Quem quiser que acompanhe.',
  pf: 'Você quer ser o maior. A subida é sua, e o soco também.',
  ce: 'Você quer saber de tudo e usa mentira, disfarce e gente para isso.',
  le: 'Você quer escapar de tudo que te prende, e engana quem for preciso.',
  pe: 'Você quer mandar, de preferência sem ninguém perceber quem manda.',
};
/* ---------- treinamentos, p. 170 a 178 ---------- */
export const TRE2: Record<string, ['g' | 'a', number, string]> = {
  'Algoz de Usuários': [
    'g',
    170,
    'Estudou as frutas para enfrentá-las. Vantagem e proficiência em toda resistência contra Akuma no Mi. Três vezes por descanso longo, troca uma falha por sucesso. No fim, ganha uma arma que acerta qualquer usuário corpo a corpo.',
  ],
  Alquimista: [
    'g',
    170,
    'Aprende a usar os kits de veneno e de herbalismo. Cria, extrai, identifica e manuseia venenos e antídotos.',
  ],
  'Arte do Tempo': [
    'g',
    170,
    'Entende nuvem, vento, raio e tempestade a ponto de usar um Clima-Tact.',
  ],
  Ator: [
    'g',
    170,
    'Com cada pessoa, o primeiro teste de Atuação ou Enganação passa sozinho. O segundo tem vantagem e o terceiro, +2. Com a mesma pessoa, só de novo em 24 horas.',
  ],
  'Bom Nadador': [
    'g',
    170,
    'Nado de 15 m, sem as penalidades de quem não é do mar. Segura o fôlego por 10 minutos, com vantagem para não soltar. Quem comer uma fruta pode trocar pelo XP gasto.',
  ],
  Botânico: [
    'g',
    170,
    'Vantagem em testes ligados a plantas. Sabe plantar e usar as sementes Pop Green.',
  ],
  'Brigão Experiente': [
    'g',
    171,
    'Se a briga começou porque você provocou e o alvo caiu na provocação, o primeiro ataque contra ele causa o dobro do dano.',
  ],
  'Combatente Montado': [
    'g',
    171,
    'Doma montarias com Persuasão CD 12 + ND. Montado, vantagem corpo a corpo contra quem estiver a pé e for menor que a montaria. Pode puxar para você o golpe que ia nela, que quase não sofre com dano em área.',
  ],
  'Concentração Inabalável': [
    'g',
    171,
    'Mantém duas coisas com concentração ao mesmo tempo e tem vantagem para não perdê-la.',
  ],
  'Conhecimento Celestial': [
    'g',
    171,
    'Reconhece qualquer dial em segundos. Absorve com a reação e aciona com a ação bônus.',
  ],
  Copiador: [
    'g',
    171,
    'Viu a técnica duas vezes, copiou, se tiver o que ela exige. Guarda até 3 e paga 2 pontos a mais por uso. Pode trocar as guardadas quando quiser.',
  ],
  Corredor: ['g', 171, 'Escolha: ignorar terreno difícil, ou deslocamento de 15 m.'],
  'Corpo de Guerreiro': [
    'g',
    172,
    'Soco de 1d8, se o seu for menor. Vida máxima aumenta em 5 vezes a Constituição. Ganha Retomar o Fôlego, ou 2 usos a mais. Uma vez por dia, dano máximo em um ataque comum.',
  ],
  'Controle Corporal': [
    'g',
    172,
    'Usa o cabelo como se fosse um braço, engorda ou emagrece à vontade e só fica Impedido se prenderem o cabelo. Na forma híbrida de uma Zoan, troca 2 pontos entre Força, Destreza e Constituição, até 22.',
  ],
  Desarmador: [
    'g',
    172,
    'Troca um ataque por uma tentativa de desarmar, disputada com Força ou Destreza do alvo. A arma cai a 1,5 m. Com 20 no dado, cai sem disputa e você pode pegá-la com a ação bônus.',
  ],
  'Diabo Vermelho': [
    'g',
    172,
    'Com a ação bônus, o golpe desarmado pega fogo: +2d6. No fim do turno, você também se queima em 2d6 por ataque feito, ou 1d6 com Haki do Armamento.',
  ],
  'Equilíbrio Perfeito': [
    'g',
    172,
    'Anda na corda bamba e no terremoto. Vantagem para não ser derrubado.',
  ],
  'Especialista em Combate Aéreo': [
    'g',
    173,
    'No ar, vantagem nos ataques, em Destreza e para não cair. Quem levar golpe seu no ar tem desvantagem para não despencar. Técnica que dá voo pode durar 1 minuto por 1 ponto a mais.',
  ],
  Estrategista: [
    'g',
    173,
    'Quem segue o seu plano tem +2 em testes e resistências, até o plano dar errado.',
  ],
  Geppo: [
    'g',
    173,
    'Gasta 3 PE. Chuta o ar e voa a distância do seu deslocamento até o próximo turno. Se levar dano, Constituição CD 17 menos o modificador para não cair.',
  ],
  Hipnotizador: [
    'g',
    173,
    'Com uma ação, o alvo resiste com Sabedoria (CD 8 + Sabedoria + proficiência) ou fica hipnotizado por 1 minuto. Você pode interrogar, iludir, comandar ou impor uma condição. O golpe quebra o transe, e a cada tentativa ele ganha +3 para resistir.',
  ],
  Improvisador: [
    'g',
    173,
    'Faltou material? Descreva a gambiarra e teste Sabedoria. O mestre diz se serve.',
  ],
  'Jogador Experiente': [
    'g',
    173,
    'Percebe trapaça e calcula as chances. Vantagem em Intuição durante jogos de azar.',
  ],
  Kamie: [
    'g',
    174,
    'Gasta 7 PE e a reação. O corpo vira papel: a cada ataque, role d20 + Destreza. Se passar do dado de quem ataca, você desvia. Acaba no primeiro golpe que acertar.',
  ],
  Ladrão: [
    'g',
    174,
    'Rouba algo específico com Prestidigitação CD 16 sem ser visto. Acha o ponto de encontro dos ladrões com Percepção CD 14. Sabe usar kits de disfarce, falsificação e cadeado.',
  ],
  'Leão da Lua': [
    'g',
    174,
    'Só para minks. Fica consciente na forma Sulong. Passado 1 minuto, a exaustão vem a cada 2 turnos, e não em todos.',
  ],
  'Punho Bêbado': [
    'g',
    174,
    'Bêbado, você luta melhor: ninguém tem vantagem contra você, seu movimento não provoca reação e seus golpes desarmados têm vantagem. Em cada turno, role 1d12: até 4 perde o turno, até 8 é normal, acima disso ganha uma ação.',
  ],
  Rastreador: [
    'g',
    174,
    'Lê pegada, galho quebrado e mentira no caminho. Vantagem em Sobrevivência.',
  ],
  'Resistência à Kairoseki': [
    'g',
    175,
    'Só para usuários. Com kairoseki, continua sem poderes e sem reação, mas o corpo aguenta: −3 m de deslocamento e no máximo 2 ataques. No mar, nada muda.',
  ],
  'Resistência à Kairoseki Superior': [
    'g',
    175,
    'Pede o treino anterior e não conta no limite de 5. Com kairoseki, perde só os poderes, 1,5 m de deslocamento e 2 pontos em Força.',
  ],
  Robusto: ['g', 175, 'Vida máxima aumenta em 3 por nível, inclusive nos que você já tem.'],
  Soru: [
    'g',
    175,
    'Gasta 3 PE. +3 m de deslocamento sem provocar reação, e o próximo ataque tem vantagem.',
  ],
  Tekkai: [
    'g',
    175,
    'Gasta 3 PE. Fica parado e ganha 10d8 de vida temporária contra concussão, corte e perfuração, até o próximo turno.',
  ],
  'Técnica Ás': [
    'g',
    175,
    'Escolha uma técnica sua. Ela tem vantagem para acertar ou dá desvantagem na resistência, e você rola o dano duas vezes e fica com o maior. Vale para até 3 técnicas.',
  ],
  'Aperfeiçoamento Bélico': [
    'a',
    176,
    'Ganha uma Aptidão Bélica do Guerrilheiro para uma arma que já sabe usar. Pode treinar até 3 vezes.',
  ],
  Bombardeador: ['a', 176, 'Soma a proficiência com canhões, lança-arpões, morteiro e bazuca.'],
  Ceifador: [
    'a',
    176,
    'Domina a foice. Com 20 no dado, corta uma cabeça, se o alvo tiver 100 PV ou menos e precisar dela. Se não puder, +2d10. Ação bônus: bate com o cabo.',
  ],
  'Combatente Ardiloso': [
    'a',
    176,
    'Com adaga, kunai ou kogatana: crítico de 18 a 20, arremesso longo sem desvantagem e um ataque a mais com a ação bônus. Ensina Adagas Voadoras (6 PE): três adagas que não erram, 1d8 cada.',
  ],
  'Combatente Exótico': [
    'a',
    176,
    'Domina chicote, mangual e zarabatana, mais uma arma à escolha. O primeiro ataque da luta com elas tem vantagem.',
  ],
  'Combatente Versátil': ['a', 177, 'Domina todas as armas de fogo e mais duas armas quaisquer.'],
  'Espadachim Negro': [
    'a',
    177,
    'Domina a espada montante. Ação bônus: golpe em círculo, com o dado da arma em todos a 1,5 m. Reação: +3 na CR e em Destreza contra dano.',
  ],
  'Guerreiro Atroz': [
    'a',
    177,
    'Domina o martelo de guerra. Com 19 ou 20, Constituição ou o alvo fica Atordoado. Ensina Rompe Montanhas (2 PE): cone de 3 m, 2d6, Destreza para metade, dobro em estruturas.',
  ],
  'Lutar com Machado': [
    'a',
    177,
    'Domina os dois machados. O pequeno, arremessado, causa 1d6 a mais. O grande faz golpe em círculo com a ação bônus.',
  ],
  'Arqueiro Treinado': [
    'a',
    178,
    'Domina o arco e dá um tiro a mais com a ação bônus. Ensina Chuva de Flechas (2 PE, 30 flechas): área de 3 m, 2d6, Destreza para metade.',
  ],
  'Espadachim Treinado': [
    'a',
    178,
    'Domina as armas cortantes, menos o machado grande. Ensina Lâmina Voadora (2 PE): corte a 9 m, 2d12.',
  ],
  'Lanceiro Treinado': [
    'a',
    178,
    'Domina lança e tridente. Arremessa a 9/15 m com 2d10 a mais e bate com o cabo na ação bônus. Ensina Perfuração Giratória (2 PE): 1d12 e Sangramento se falhar em Constituição.',
  ],
};
/* ---------- raças, p. 15 a 34 ---------- */
const CM: Par = [
    'Criatura do mar',
    'Precisa do dobro de água de um humano, e do quádruplo em dia quente, ou ganha exaustão.',
  ],
  BR: Par = [
    'Respiração adaptável',
    'Brânquias e pulmões: respira no ar e na água. As brânquias fecham no ar.',
  ],
  VS: Par = ['Visão submersa', 'Enxerga até 36 m no fundo. No escuro total, só em cinza.'],
  FS: Par = [
    'Força superior',
    'Proficiente em testes e resistências de Força, com metade da proficiência a mais.',
  ],
  NS: Par = ['Natação superior', 'Debaixo d’água, +1 para acertar corpo a corpo.'],
  TRI: Par = ['Maestria cultural', 'Já sabe usar tridente.'],
  SV: Par = [
    'Preconceito severo',
    'Desvantagem sempre em Atuação, Enganação e Persuasão com humanos. Preços mais altos e porta na cara.',
  ],
  ANC: Par = [
    'Ancestralidade',
    'Escolha o bicho: até 2 traços comuns e 1 específico da lista de Zoan. Se for um caçador carnívoro, pode trocar todos por Predador.',
  ];
export interface R2 {
  alt: string;
  peso: string;
  t: Par[];
  r: Par[];
  ex?: Par[];
  ped: string;
}
export const RAC2: Record<string, R2> = {
  humano: {
    alt: '1,50 a 5 m',
    peso: '65 a 600 kg',
    ped: 'Espalhados por todas as ilhas. A maior parte vive sob o Governo Mundial, que cobra tributo em troca de proteção.',
    t: [
      ['Adaptação', 'Treina 3 perícias à escolha.'],
      ['Especialização', '+1 em uma habilidade, mesmo já aumentada pelo ajuste de raça.'],
      ['Resiliência', 'Proficiente em uma resistência à escolha.'],
      ['Versatilidade humana', 'Soma metade da proficiência nos testes que você não treinou.'],
    ],
    r: [],
  },
  hpeixe: {
    alt: '1,90 a 6 m',
    peso: '100 a 800 kg',
    ped: 'Vêm da Ilha dos Homens-Peixe, dez mil metros abaixo do mar, dentro de uma bolha de resina. Até duzentos anos atrás, a lei os tratava como peixe.',
    t: [FS, TRI, NS, BR, VS, ANC],
    r: [CM, SV],
  },
  meio: {
    alt: '1,70 a 3 m',
    peso: '80 a 220 kg',
    ped: 'Filhos de humano com povo do mar. Passam por humanos até a emoção trazer à tona barbatana e dente.',
    t: [
      ['Adaptação', 'Treina 2 perícias à escolha.'],
      [
        'Dois mundos',
        'Na criação, escolha um: a ancestralidade do mar ou os traços culturais dos humanos.',
      ],
      ['Natureza solitária', '+2 em Sobrevivência.'],
      BR,
      ANC,
    ],
    r: [
      CM,
      [
        'Preconceito mediano',
        'Só quando percebem o que você é: desvantagem social e vendedor mentindo.',
      ],
    ],
  },
  sireno: {
    alt: '1,80 a 6 m',
    peso: '80 a 800 kg',
    ped: 'Dividem a ilha com os homens-peixe. Pacíficos, e com motivo para temer a superfície: sereias valem fortuna no mercado de escravos.',
    t: [
      ['Charme natural', 'Vantagem em Atuação, Enganação e Persuasão.'],
      ['Falar com peixes', 'Adestra animais do mar com Sabedoria ou Espírito.'],
      FS,
      [
        'Golpe de cauda',
        'Ação bônus: 1d8 de concussão ou agarrar, se não usou Atacar no turno. Também serve para usar objeto ou sacar arma.',
      ],
      TRI,
      NS,
      BR,
      ['Salto superior', 'Com uma ação, salta 9 m para cima, parado.'],
      VS,
      ANC,
    ],
    r: [
      CM,
      [
        'Inadaptação à terra',
        'Em terra firme, não usa Disparada. Passa aos 30 anos, quando a cauda se divide, ou com mais de uma cauda.',
      ],
      ['Preciosidade', 'Só para fêmeas: caçadores de sereia estão sempre por perto.'],
      ['Preconceito severo', 'Só para machos: as mesmas portas fechadas dos homens-peixe.'],
    ],
  },
  mink: {
    alt: '1,30 a 6 m',
    peso: '50 a 900 kg',
    ped: 'Vivem em Zou, uma ilha nas costas de um elefante que nunca para de andar. Cumprimentam com abraço e a palavra garchu.',
    t: [
      [
        'Electro',
        'Uma vez por turno, com a ação bônus, soma 1d10 elétrico no golpe corpo a corpo, antes de saber se acertou. Usos por dia iguais ao nível. Em 5 deles, não gasta a ação bônus.',
      ],
      ['Furtividade animal', 'Ninguém tem vantagem para te achar, nem com Haki da Observação.'],
      ANC,
    ],
    r: [
      [
        'Instintos animalescos',
        'Existe um objeto que te tira do sério. Ao ver, Espírito CD 15 ou fica 1d4 turnos distraído, como Atordoado.',
      ],
      ['Preconceito mediano', 'Desvantagem social com humanos.'],
    ],
    ex: [
      [
        'Forma Sulong',
        'Ao olhar a lua cheia, com a ação bônus: movimento em dobro, metade dele em voo, e Electro à vontade. Uma onda de 6 m causa 3d12 (Destreza CD 13 + Espírito). Sem o treino Leão da Lua, você ataca todo mundo. Depois de 1 minuto, 1 exaustão por turno.',
      ],
    ],
  },
  celestial: {
    alt: '1,50 a 2,50 m',
    peso: '80 a 200 kg',
    ped: 'Moram em ilhas de nuvem, a dez mil metros de altura. As asas são pequenas e só enfeitam. Os dials fazem o serviço da casa.',
    t: [
      ['Afinidade cultural', 'Absorve com dial usando a reação e aciona com a ação bônus.'],
      ['Habitat natural: céu', 'Nenhuma penalidade por altitude.'],
      ['Herança cultural', 'Conhece todos os dials. Começa com 3 comuns diferentes e 1 de guerra.'],
      ['Leveza', '−2d6 em qualquer dano de queda.'],
      [
        'Oxigênio abundante',
        'Até 5.000 m acima do mar, vantagem em Acrobacia e na resistência de Destreza.',
      ],
    ],
    r: [
      ['Inadaptação à água', 'Submerso, desvantagem em Acrobacia.'],
      ['Preconceito leve', 'Humanos estranham as asas: nunca tem vantagem social com eles.'],
    ],
  },
  kuja: {
    alt: '1,50 a 3 m',
    peso: '60 a 190 kg',
    ped: 'Guerreiras de Amazon Lily, no meio do Calm Belt, onde homem não entra. Para elas, beleza é força.',
    t: [
      [
        'Charme exótico',
        'Vantagem em Atuação, Enganação e Persuasão com quem se atrai por mulheres.',
      ],
      [
        'Cobra companheira',
        'Entende tudo e obedece. CR 13, 22 PV, desloca 7,5 m. Morde com +2: 1d4 e Constituição CD 13 ou Envenenado. Vira arco ou algema na sua mão.',
      ],
      [
        'Iniciação no Haki',
        '1 Ponto de Ambição em cada nível par, a partir do 2. No 12, os 2 por nível de todo mundo. Não desperta o Haki sozinha.',
      ],
    ],
    r: [
      ['Isolada do mundo', 'Desvantagem em História.'],
      [
        'Desconfiança de homens',
        'Ao conhecer um homem, Intuição CD 15 para não tratá-lo como ameaça. Se falhar, role 1d6 e veja a reação na página 25.',
      ],
    ],
  },
  gigante: {
    alt: '13 a 20 m',
    peso: '15 a 45 toneladas',
    ped: 'Quase todos vêm de Elbaf. Vivem três vezes mais que humanos e resolvem discussão em duelo de anos.',
    t: [
      ['Corpo assustador', '+2 em Intimidação.'],
      [
        'Força colossal',
        'Proficiente em Força, com a proficiência em dobro. O que afeta até Grande, nas suas mãos, afeta Enorme.',
      ],
      ['Grande alcance', '+1 para acertar corpo a corpo.'],
      ['Guerreiro nato', 'O dado do golpe corpo a corpo vira d12.'],
      [
        'Resistência dos gigantes',
        'Dado de vida d12 em qualquer estilo. Com Heavy Point, +3 PV por nível.',
      ],
      ['Tanque natural', 'Levou 10 ou mais de dano de uma vez? Recupera 1d6 + Constituição.'],
    ],
    r: [
      ['Desengonçado', '−5 em testes de Destreza.'],
      [
        'Grande alvo',
        'Quem te ataca tem +5. Em Força e Destreza para metade do dano, você falha sempre.',
      ],
      ['Imensidão', 'Desvantagem em Furtividade.'],
      [
        'Necessidades gigantescas',
        'Come e bebe por cem, e ocupa o lugar de 30 no navio. Armas e roupas custam dez vezes mais.',
      ],
    ],
  },
  anao: {
    alt: '10 a 15 cm',
    peso: '0,5 a 2 kg',
    ped: 'Rabo peludo, nariz pontudo e fé em qualquer coisa que contem. Escravos por séculos, hoje são os culpados quando algo some em Dressrosa.',
    t: [
      ['Alvo pequeno', '+1 na CR enquanto puder se mexer.'],
      ['Conexão com a natureza', 'Adestra insetos e bichos com Sabedoria ou Espírito.'],
      ['Estômago pequeno', 'Metade de um consumível já faz efeito inteiro.'],
      ['Força de gigante', 'O dado do golpe corpo a corpo vira d10.'],
      ['Habitat natural: floresta', '+2 em Sobrevivência na mata.'],
      ['Naturalista', 'Pode pegar Alquimista nos traços culturais, mesmo acima do limite de XP.'],
      [
        'Piscar',
        'Vantagem em Furtividade fora da luta. Na luta, some à vista de todos com a ação bônus, se houver onde.',
      ],
    ],
    r: [
      ['Corpo pequeno', 'Dado de vida d8 em qualquer estilo. Com Heavy Point, −3 PV por nível.'],
      ['Ingenuidade anormal', '−5 em Intuição.'],
      [
        'Manuseio desajeitado',
        'Desvantagem para atacar com arma de tamanho normal. A sua versão reduzida custa um quinto.',
      ],
    ],
  },
  lunariano: {
    alt: '1,80 a 5 m',
    peso: '90 a 600 kg',
    ped: 'Moravam no topo da Red Line e eram tidos como deuses. Quase não sobrou nenhum: o Governo paga ฿ 100.000.000 por uma pista.',
    t: [
      [
        'Controle do fogo',
        'Uma vez por turno, com a ação bônus, soma 1d10 de fogo no golpe corpo a corpo, antes de saber se acertou. Usos por dia iguais ao nível. Em 5 deles, não gasta a ação bônus.',
      ],
      [
        'Forma Ignição',
        'Ação bônus para trocar. A chama das costas apaga: deslocamento 15 m, um ataque a mais por rodada (3 vezes por dia) e ação bônus para vantagem no primeiro ataque.',
      ],
      [
        'Forma Resiliente',
        'A chama acende: +1 na CR e resistência ao primeiro golpe de cada turno. Sem Controle do Fogo, e no máximo 9 m de deslocamento.',
      ],
      [
        'Hakka, no nível 7',
        '2º grau, 6 pontos, reação ao levar dano. Explosão de 3 m: 5d6 de fogo, Destreza para metade.',
      ],
      [
        'Andon, no nível 10',
        '3º grau, 9 pontos. Cone de 9 m com 9d6 de fogo, Destreza para metade. Ou um alvo a 15 m: 9d12.',
      ],
      [
        'Fushi, no nível 13',
        '4º grau, 12 pontos. Por 1 minuto, na forma Resiliente, imune a tudo que não seja dano Verdadeiro.',
      ],
    ],
    r: [
      [
        'Cabeça a prêmio',
        'Se mostrar o rosto em público, o mestre rola 1d12: com 10 ou menos, no dia seguinte vem um grupo do Governo te buscar.',
      ],
      SV,
    ],
  },
};
export const CULT =
  'Na criação, escolha 1 treinamento geral, mais metade do modificador de Sabedoria. Cada um custa até 7.000 XP no livro, e aqui sai de graça, sem tutor e sem tempo. Ou troque todos por um único treinamento com arma. Com Sabedoria negativa, espere ela subir.';
export const AJR = '+2 em duas habilidades, ou +2 em uma e +1 em duas, ou +1 em quatro.';
