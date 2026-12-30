/* Estilos de combate por extenso, com outras palavras. OP RPG 1.4, p. 39 a 100. */
import type { Par } from './banco1';
const DA = (a: string, b: string) =>
    `Sem armadura, a sua CR é 10 + ${a} ou ${b}, o que preferir. O outro também soma, mas só até metade do seu nível.`,
  PS =
    'Com uma ação e um kit de primeiros socorros, cura 3d10 + Sabedoria e tira Desidratado, Hipotérmico, Letárgico, Queimado, Sangramento e Sonolento. A mesma pessoa só cura de novo depois de um descanso. Só para tirar condições, usa a ação bônus. Vira 6d10 no nível 8 e 8d10 no 14.',
  RF =
    'Ação bônus: recupera 2d6 + Constituição de vida, 3 vezes por descanso longo. Vira 2d12 no nível 9 e 4d12 no 15.',
  AO =
    'Quando um inimigo que você vê sai do seu alcance por vontade própria, use a reação e bata nele.',
  DO =
    'Com uma arma cortante na mão, soma metade da proficiência na CR. Ao ser atacado, use a reação para somar ela inteira. Ganha mais 1 na CR no nível 6, e 2 no 10.',
  TC = 'Nas perícias treinadas, 9 ou menos no dado conta como 10. Não vale para as do ofício.',
  MC =
    'Ação bônus: recupera 1d8 de energia e 1d12 + Constituição de vida. Usos iguais à Constituição por descanso longo. No nível 12, 2d6 e 2d12.',
  CB = (a: string) =>
    `No crítico com ${a}, rola 1 dado da arma a mais. São 2 no nível 14 e 3 no 18.`,
  DS = 'O dado do seu soco cresce com o nível, como mostra a tabela.';
export const EST2: Record<string, { ar: string; kit?: string; f: Record<string, string> }> = {
  atirador: {
    ar: 'Armas de fogo, lançador de arpão, bazuca, canhão de mão e armas de navio',
    kit: 'Abrir cadeado, escalada e primeiros socorros',
    f: {
      Hissatsu:
        'Todo acerto à distância causa o dano extra da tabela. E você soma metade da proficiência a mais para acertar de longe.',
      'Caminho do Atirador':
        'Escolha para sempre. Duelista: com duas pistolas, soma metade da proficiência na CR, e ganha 2 PV por nível. Sniper: enxerga a 80 km, tem a proficiência em dobro na Percepção pela visão, desloca 15 m sem ligar para terreno difícil e corre 1 hora sem cansar.',
      'Esquiva Sobrenatural':
        'Se um inimigo que você vê te acertar, use a reação e leve metade do dano.',
      'Primeiros Socorros': PS,
      'Fuga Certa': 'Em cada turno, a ação bônus pode ser Disparada, Esconder ou Esquivar.',
      'Atirador de Elite':
        'Técnicas de tiro com o dobro do alcance, sem desvantagem na distância longa e sem ligar para cobertura parcial. Pode aceitar −5 no acerto para causar +10. Duelista: atira de perto sem desvantagem, dá um tiro a mais com a ação bônus e atira com a reação em quem entra ou sai de perto. Sniper: dobra o alcance da arma com a ação bônus e escala 9 m.',
      'Ataque Extra': 'Ataca 2 vezes na ação Atacar. São 3 no nível 11 e 4 no 18.',
      'Carga de Adrenalina':
        'Ação bônus, 3 usos: gasta 4, 6 ou 8 PE e ganha +1, +2 ou +3 na CR por 1 minuto. No nível 10, um uso de +1 sai de graça por descanso longo. No 15, dura 2 minutos.',
      'Talento Confiável': TC,
      'Alvo Travado':
        'Ação bônus e 2 PE: por 1 minuto, vantagem à distância contra um alvo que você vê. Um por vez.',
      'Recuo Estratégico':
        'Com uma ação, recua o seu deslocamento sem provocar reação e recupera 1d8 PE. 2 vezes por dia.',
      'Atirador Aguçado':
        'O dano das suas técnicas à distância nunca fica abaixo da metade do máximo.',
      'Mira Superior': 'Duas vezes por turno, um acerto à distância causa o dano máximo dos dados.',
    },
  },
  carateca: {
    ar: 'Armas marciais e tridente',
    f: {
      'Ataque Desarmado': DS,
      'Soco Vazio':
        'O soco viaja pela umidade do ar e acerta a 6 m, 1 vez por turno. São 2 no nível 7 e 3 no 15.',
      'Defesa Aprimorada': DA('Força', 'Constituição'),
      'Samehada Shotei':
        'Erraram um golpe corpo a corpo em você? Use a reação e jogue o ataque em outra criatura a 1,5 m do agressor. A mesma reação vale 2 vezes no nível 6 e 3 no 9. Uma vez por dia, faz isso até com um golpe que acertou.',
      'Combate Especializado':
        'Filho do Mar, submerso: resistência a dano físico. No 5, nada 15 m e fica 10 minutos sem respirar. No 7, técnicas com 2 dados a mais. No 9, Soco Vazio a 15 m com +1d10. Cavaleiro do Mar, em terra: por 2 PE e a reação, para todos os projéteis até o seu turno. No 4, um soco em cone de 9 m, 2d8 + Força. No 6, o soco respinga em quem está a 1,5 m. No 8, ignora resistência e invulnerabilidade, até de Logia.',
      'Ataque Extra': 'Ataca 2 vezes na ação Atacar. São 3 no nível 11.',
      'Mente e Corpo': MC,
      'Crítico Marcial': 'O soco faz crítico com 19 ou 20.',
      'O Samehada Shotei':
        'Agora o golpe devolvido pode acertar o próprio agressor. Se acertar, o próximo ataque dele tem desvantagem.',
      'Ataque Atordoante':
        'No crítico desarmado, ou gastando 4 PE, o alvo faz Constituição ou fica Atordoado até o fim do próximo turno dele.',
      'Golpe Desestabilizador':
        'Uma vez por turno, quem levar seu golpe faz Constituição ou fica Estremecido até o fim do próximo turno.',
      'Gentileza do Mar':
        'Submerso, cada técnica custa menos: tire o grau dela do preço, até o mínimo de 1.',
      'Mestre Carateca': 'Força e Destreza +4, com máximo de 24.',
    },
  },
  ciborgue: {
    ar: 'Nenhuma',
    f: {
      'Pele de Aço':
        'CR fixa em 17, sem modificadores. Vira 19 no nível 6 e 21 no 10. Quem te bate corpo a corpo sem Haki leva o dano de volta da tabela. Contra tiro, uma vez por rodada, reduz 1d8 (1d10 no 9, 2d10 no 15). Bala comum nem arranha.',
      'Corpo Robótico': 'Escolha 1 modificação agora e mais 1 em cada nível ímpar.',
      'Strong Hammer':
        'Seu golpe desarmado causa 1d10. Em ataques e dano, pode usar Sabedoria no lugar de Força ou Destreza.',
      'Buster Gun':
        'Um braço vira canhão: troca 1 ataque por um disparo de 1d8 + Sabedoria a 12/18 m. No nível 6, troca 2 ataques, ou junta tudo em um tiro de 3d12 + Sabedoria.',
      'Propulsão de Emergência':
        'Ação bônus: voa 12 m em linha reta. Se bater em alguém até Grande, ataca e leva a criatura junto. Usos iguais à Sabedoria por descanso.',
      'Guerreiro da Ciência': 'Escolha uma parte especial: Giga-Arm, Mega-Head ou Proto-Body.',
      'Visão Robótica':
        'Ação bônus para trocar de olhar: mira (+2 no próximo tiro), calor (vê escondidos e invisíveis a 12 m), captura (grava imagens e as usa no Holograma) e noturna (18 m).',
      'Reparos de Emergência':
        'Ação bônus: recupera 4d8 + nível. Uma vez por dia, 2 no nível 12 e 3 no 18.',
      'Ataque Extra': 'Ataca 2 vezes na ação Atacar.',
      'Mente Artificial':
        'Ação bônus: tira de si Alucinado, Amedrontado, Apaixonado, Enfeitiçado, Enfurecido, Letárgico e Sonolento.',
      Overclock:
        'Por 1 minuto, desloca 15 m e, uma vez por turno, soma 1d6 elétrico no golpe. Quem levar o choque tem desvantagem para atacar outro que não você. Volta com um descanso.',
      'Tecnologia Avançada':
        'Com menos da metade da energia, recupera metade do total. Uma vez por dia.',
      'Membros Extras':
        'Braços a mais: com a ação bônus, faz 1 ataque, usa um objeto ou troca de arma.',
      'Força Ciborgue': 'Força e Constituição +4, com máximo de 24.',
    },
  },
  espadachim: {
    ar: 'Armas cortantes',
    f: {
      Hagakure:
        'Todo acerto com lâmina causa o dano extra da tabela. No crítico, uma vez por turno, ataca de novo.',
      'Consciência Expandida':
        'Dano em dobro contra objetos e estruturas: cedro no começo, ferro e carvalho no nível 7, aço e cerejeira no 11, aço temperado e madeira Adam no 15.',
      'Postura de Espadachim':
        'Cada número de espadas é uma postura, com um traço sempre ligado e duas manobras. Aprende uma agora e outra nos níveis 3, 6, 9 e 15. Em vez de uma nova, pode pôr uma manobra ou uma técnica de outra postura em uma que já sabe.',
      'Crítico Aprimorado': 'Crítico com 19 ou 20. No nível 15, de 18 a 20.',
      'Defesa Ofensiva': DO,
      Empunhadura:
        'Escolha uma. Lâmina Forte: técnicas de área com 3 m a mais e dado da arma mínimo de 1d10. Lâmina Gentil: +1 no acerto das técnicas e um ataque a mais com a ação bônus.',
      'Estilo Especial':
        'Escolha o número de espadas que é a sua marca. Uma vez por dia, uma técnica desse número causa dano máximo. São 2 no nível 10 e 3 no 16. Pode trocar a marca ao subir de nível.',
      'Ataque Extra': 'Ataca 2 vezes na ação Atacar.',
      'Crítico Brutal': CB('lâmina'),
      'Roubar Técnicas':
        'Viu uma técnica de espada? Sabedoria CD 15 + grau para aprendê-la e pagar em energia. Cada vez que revê em 24 horas, a CD cai 1, até 3. Só até o maior grau que você já tem.',
      Mutoryu: 'Faz técnicas de toque sem espada. O dado vira d8 e o dano, concussão.',
      'Análise de Batalha':
        'Ação bônus: transforma um acerto em crítico. 3 usos, e recupera 1 por descanso longo.',
      'Empunhadura Perfeita': 'Ganha a outra empunhadura também, com qualquer lâmina.',
      'Aura Demoníaca':
        'Por 2 PE, uma técnica cortante tem vantagem, dá desvantagem na resistência e causa dano Verdadeiro. A ilusão triplica as suas espadas. Pode manter a forma por 1 minuto, uma vez por descanso longo.',
      'Postura Aperfeiçoada':
        'Escolha um traço de postura: ele fica sempre ligado, com qualquer número de espadas.',
    },
  },
  oni: {
    ar: 'Kanabo, ou tacape',
    f: {
      'Ataque Desarmado': DS,
      'Demônio Encarnado':
        'Cada inimigo que você derruba na luta dá +1 no dano com o kanabo, até metade do seu nível. Acaba com o encontro.',
      'Defesa Aprimorada': DA('Força', 'Constituição'),
      'Sede de Sangue':
        'Derrubou um inimigo, recupera a vida da tabela. Até 5 vezes o seu nível por dia.',
      'Retomar o Fôlego': RF,
      'Shuron Hakke':
        'Ação bônus, 1 minuto. Em cada turno, role 1d6 e veja o humor: 1 Sedutor, cura 1d10 ao levar dano. 2 Chorão, desloca 15 m sem provocar reação. 3 Deprimido, nada. 4 Brigão, um ataque a mais. 5 Sanguinário, crítico com 19 ou 20. 6 Risonho, vantagem corpo a corpo. Tudo melhora no nível 10. Uma vez por dia, 2 no nível 5 e 3 no 10.',
      'Ataque Extra': 'Ataca 2 vezes na ação Atacar. São 3 no nível 11.',
      'Ataque de Oportunidade Brutal':
        AO + ' Pode empurrar 9 m quem falhar em Força. Se bater em algo sólido, leva mais 3d8.',
      'Brutalidade Excessiva':
        'Fez um crítico? Todos que viram têm desvantagem no próximo ataque contra você.',
      'Crítico Brutal': CB('kanabo'),
      'Besta Imparável':
        'Ação bônus: dobra o deslocamento e ganha 30 de vida temporária até o próximo turno. Ou refaz uma resistência que falhou. Usos iguais à proficiência por descanso longo.',
      'Olhar Assustador':
        'Reação: alguém a 9 m que vai rolar qualquer coisa rola com desvantagem. Usos iguais à proficiência por descanso.',
      'Aspecto Bestial':
        'Quando você derruba alguém, o dano que sobrou assusta quem está a 3 m: Espírito, ou leva esse dano como Psíquico.',
      'Sede de Sangue Revigorante': 'Cada inimigo derrubado também devolve 2 PE. Até 20 por dia.',
      Invencibilidade:
        'O kanabo causa 1d12 e você ganha 60 PV. Três vezes por dia, a reação zera qualquer dano, até Verdadeiro. Ou tira 1 exaustão com a ação bônus.',
    },
  },
  guerrilheiro: {
    ar: 'Armas cortantes, de fogo, especiais e marciais',
    kit: 'Escalada e primeiros socorros',
    f: {
      'Mestre das Armas':
        'Escolha 1 Aptidão Bélica agora, mais 3 no nível 5 e mais 3 no 10. Só uma funciona por turno. Ação bônus: guarda duas armas e saca outras duas.',
      Doutrinamento:
        'Seu soco cresce como na tabela. Em qualquer ataque e dano, pode usar Sabedoria.',
      'Bom de Improviso': 'Falhou em um teste por menos de 5? Passou. 3 usos por descanso curto.',
      'Defesa Aprimorada': DA('Constituição', 'Sabedoria'),
      Camuflagem:
        'Anda metade do movimento e testa Furtividade com vantagem, com Destreza ou Sabedoria.',
      'Primeiros Socorros': PS,
      'Especialista em Combate':
        'Aprende 2 efeitos para mexer nas suas técnicas, mais 2 no nível 6 e 2 no 10. Um por técnica. Três vezes por descanso longo, sai de graça.',
      'Ataque Extra': 'Ataca 2 vezes na ação Atacar. São 3 no nível 11.',
      'Aprendizado Rápido':
        'Aprende um treinamento qualquer na hora, sem XP, tempo ou tutor. Outro no nível 13.',
      'Ataque de Oportunidade Estratégico':
        'Reação para bater em quem sai do seu alcance, ataca alguém ou leva dano a 1,5 m de você. O alvo faz Constituição ou ataca com desvantagem até o fim do próximo turno. Por 1 PE, soma 1 dado de dano ou dá desvantagem nesse teste.',
      Potencializador:
        'Ataques comuns fazem crítico com 19 ou 20. No crítico, escolha: o alvo leva 1d6 a mais sempre que sofrer dano, é atacado com vantagem ou ataca com desvantagem. Até o seu próximo turno.',
      'Gerenciamento de Energia':
        'Com uma ação, recupera 2d6 + Sabedoria de energia. Uma vez por dia. No nível 16, 3d6 e 2 vezes.',
      'Recuo Estratégico':
        'Ação bônus: recua o dobro do deslocamento sem provocar reação e recupera 4d10 + Sabedoria de vida. 2 vezes por dia.',
      'Ataque Furtivo': 'Primeiro ataque contra alguém surpreso, ou que ainda não agiu: +2d10.',
      'Mestre de Estratégias':
        'Nunca é surpreendido, é sempre o primeiro e joga dois turnos seguidos no começo de cada luta.',
    },
  },
  lutador: {
    ar: 'Armas marciais',
    f: {
      'Ataque Desarmado': DS,
      Retaliação:
        'Levou dano de alguém a 1,5 m? Use a reação e bata de volta. São 2 golpes no nível 8.',
      'Bom de Briga':
        '3 usos por descanso: um 1 ou 2 no dado de dano conta como o máximo, um crítico contra você vira golpe comum, ou você refaz um ataque em que tirou 1.',
      'Defesa Aprimorada': DA('Força', 'Constituição'),
      'Retomar o Fôlego': RF,
      Investida:
        'Uma vez por turno, correu 3 m em linha reta e acertou o soco: +1d6. O alvo faz Força ou voa 6 m. Se bater em algo sólido, mais 2d8.',
      'Posições de Luta':
        'Aprende 2 posições, mais 2 nos níveis 6, 8 e 10. Assume uma no começo do turno. No nível 10, duas ao mesmo tempo.',
      'Ataque Extra': 'Ataca 2 vezes na ação Atacar. São 3 no nível 11.',
      'Golpe Brutal':
        'No crítico corpo a corpo, 1 dado a mais e role 1d12. O alvo faz Constituição ou: 1 a 3, cai. 4 e 5, anda metade. 6 e 7, sem reação nem ação bônus. 8 e 9, ataca com desvantagem. 10 e 11, sem ação. 12, Atordoado.',
      Sedento: 'Ganha uma ação a mais no turno. Uma vez por descanso, 2 no nível 10.',
      'Ataque de Oportunidade Impiedoso':
        'Quando um inimigo sai do seu alcance, a reação vale 2 ataques.',
      'Resistência Sobrenatural':
        'Na luta, no fim de cada turno seu, ganha 2d10 + Constituição de vida temporária. Não soma com a que já tem: escolha.',
      Subjugador:
        'Acertou alguém até Grande? Por 1 PE, agarra, e os seus socos nele têm vantagem. No turno seguinte, por 2 PE, imobiliza: os dois ficam Impedidos.',
      'Retaliação Aprimorada':
        'Antes de levar o dano, por 4 PE e a reação, dá 3 golpes, joga o agressor a 6 m e não sofre nada.',
      'Espírito de Luta':
        'Começou o turno com menos de 50 PV? Constituição CD 15 e volta para 100. Com menos de 5 PE, o mesmo teste volta para 10. A CD sobe 1 a cada vez, até o descanso longo.',
      'Vontade de Ferro':
        'Caiu a 0 e não morreu? Constituição CD 10: passou, levanta com metade da vida. Falhou, com 1. Uma vez por descanso longo.',
    },
  },
  ninja: {
    ar: 'Katana, kunai, adaga, shuriken, foice e arco',
    kit: 'Abrir cadeado, disfarce, escalada e venenos',
    f: {
      'Ataque Silencioso':
        'Uma vez por turno, soma os d6 da tabela em um acerto, se atacou com vantagem ou se outro inimigo do alvo está a 1,5 m dele.',
      'Arte Ninja': 'Escolha um truque agora e mais um a cada nível.',
      'Defesa Ofensiva': DO,
      Assassinar:
        'Vantagem contra quem ainda não agiu na luta, e o acerto nele vale como crítico. No nível 10, ele ainda faz Constituição ou leva 5d10 a mais no primeiro golpe.',
      'Ataque de Oportunidade': AO,
      Arremessador:
        'Arremessa qualquer arma que não seja pesada a 6/18 m, com pelo menos 1d8. Crítico com 19 ou 20 (18 no nível 15) e dados a mais no crítico: 1, depois 2 no 13 e 3 no 17. Shuriken: uma extra com a ação bônus. Reação: apara um projétil, tirando 1d10 + Destreza + nível. Se zerar, pega e devolve por 1 PE.',
      'Ataque Extra': 'Ataca 2 vezes na ação Atacar.',
      'Furtividade Suprema': 'Vantagem em Furtividade, com a proficiência em dobro.',
      'Esquiva Ninja':
        'Quando Destreza vale metade do dano: passou, não leva nada. Falhou, leva metade.',
      'Sentido de Perigo':
        'Vantagem em Destreza contra o que você vê vindo, e na iniciativa. Mesmo surpreso, age no primeiro turno.',
      'Ataque de Oportunidade Superior':
        'Bate em quem sair do seu alcance ou atacar outro perto de você, mesmo com habilidade que evite reação. Se acertar, o alvo para onde está.',
      'Talento Confiável': TC,
      'Reflexos de Ninja':
        'No começo da luta, joga dois turnos: um na sua vez e outro no fim da ordem. Não vale se estiver surpreso.',
      Elusivo: 'Ninguém tem vantagem para te atacar, a menos que você esteja incapacitado.',
      'Golpe de Sorte':
        'Transforma um ataque que errou em acerto, ou trata um teste como 20 no dado. Volta com um descanso.',
    },
  },
  okama: {
    ar: 'Armas marciais',
    f: {
      'Resistência Okama':
        DA('Constituição', 'Espírito') +
        ' Escolha também um gênero: ao levar concussão de alguém assim, recupera 1d6.',
      'Ataque Desarmado': DS + ' Pode usar Espírito no lugar da Força, para acertar e no dano.',
      'Okama Dash': 'Deslocamento de 12 m. No nível 10, 15 m.',
      'Protegendo um Amigo':
        'Um amigo a 6 m vai levar um golpe? Use a reação, corra e receba no lugar dele, tirando os dados da tabela. Se zerar o dano, ainda bate no agressor. Contra humanoide, recupera 1 PE, ou 2 se zerou.',
      'Surto de Okama': 'Uma ação a mais no turno. Uma vez por descanso, 2 no nível 10.',
      'Okama Way': 'Depois do descanso longo, escolha o dia: Amizade ou Amor.',
      'Ataque Extra': 'Ataca 2 vezes na ação Atacar. São 3 no nível 11.',
      'Ataque de Oportunidade': AO,
      Relevé:
        'Na ponta dos pés: terreno difícil não te atrasa e o seu movimento não provoca nenhuma reação.',
      'Acerto Destruidor':
        'Acertou corpo a corpo? Por 1 PE, +1d8, e mais 1d8 por PE, até 5d8. Pode trocar dados por uma condição, com Constituição para evitar: 1 dado para Caído ou Surdo. 2 para Cego, Estremecido, Incapacitado, Letárgico, Pesado ou Sufocado.',
      'Ballet Kenpo':
        'Sempre rodando: ninguém tem vantagem contra você. Um golpe que acerta interrompe até o seu próximo turno.',
      'Makeup Armor':
        'Maquiagem que apanha no seu lugar: absorve 40 de dano, ou 80 no nível 14. Imune a Atordoado e Envenenado, e resistência a concussão. Refazer leva 2 horas e uma caixa de maquiagem. Água desmancha.',
      'Amizade Okama':
        'Você e os amigos a 6 m somam o seu Espírito em toda resistência. 9 m no nível 17.',
      Stalker:
        'Ação bônus, 1 minuto: bate em todo mundo que se mexer 1,5 m no seu alcance, sem gastar a reação. 3 por dia.',
      'Ballet Kenpo Aprimorado':
        'Agora os ataques contra você têm desvantagem, até alguém acertar.',
    },
  },
  rokushiki: {
    ar: 'Armas marciais',
    kit: 'Abrir cadeado, disfarce e falsificação',
    f: {
      'Ataque Desarmado': DS + ' Pode usar Destreza no lugar da Força.',
      Espionagem:
        'Aprendizado Rápido: treina 2 perícias por dia. Ataques Incapacitadores: troca o dano por Cego, Surdo ou Mudo em humanoide com até 100 PV, com Constituição para evitar. Caminho das Sombras: escala e nada no seu deslocamento e ignora terreno difícil, ou abre mão disso por vantagem em Furtividade. Infiltrador: em 7 dias e ฿ 50.000, monta uma identidade falsa perfeita.',
      Resiliente:
        'Refaz uma resistência que falhou. Uma vez por descanso longo, 2 no nível 10 e 3 no 15.',
      'Defesa Aprimorada': DA('Destreza', 'Constituição'),
      'Ataque de Oportunidade Traiçoeiro': 'Reação para bater em quem entra ou sai do seu alcance.',
      'Arma Viva':
        'Ação bônus para trocar de modo: Assassino, para um alvo, ou Assalto, para vários.',
      'Ataque Extra': 'Ataca 2 vezes na ação Atacar. São 3 no nível 11.',
      'Golpe Certeiro':
        'Por 3 PE, uma vez por rodada, o seu ataque ignora qualquer reação, e o alvo perde a dele. No nível 11, vale para 2 ataques.',
      'Mente e Corpo': MC,
      'Habilidades Aperfeiçoadas':
        'Um incremento de habilidade a mais agora e outro no nível 14, só em Força, Destreza ou Constituição.',
      'Tekkai Kenpo':
        'Usa Tekkai com a ação bônus e continua andando, com metade da proteção. Nesse tempo, quem levar seu soco faz Constituição ou sofre 1d6 a mais e ataca com desvantagem. Agarrado a alguém, Tekkai com a ação protege em dobro, e os dois ficam Incapacitados.',
      'Lutador Perfeito':
        'Errou um ataque? Repita com vantagem. Uma vez por descanso, 2 no nível 13 e 3 no 17. Ou pague 2 PE, uma vez por turno.',
      'Táticas de Espionagem Avançadas':
        'Perícias do dia com o dobro da proficiência. Incapacitar até 300 PV, e deixar Inconsciente no crítico contra alguém surpreso. Furtividade com vantagem sempre. E máscaras idênticas a quem você já viu, por ฿ 50.000: Percepção CD 19 para notar.',
      'Estratégia de Batalha':
        'Com metade da vida ou menos, no começo do turno, recupera 20 + Constituição de vida e 1 PE. Não vale com 0 PV nem com exaustão.',
      'Análise de Espião':
        'Gasta a ação estudando alguém. Por 24 horas contra essa criatura: vantagem para resistir e atacar, desvantagem nos ataques dela e +1d10 no seu dano.',
    },
  },
};
/* ---------- escolhas dentro do estilo ---------- */
export interface Esk {
  k: string;
  e: string;
  t: string;
  q: (n: number) => number;
  x: string;
  o: Par[];
}
const deg = (l: [number, number][]) => (n: number) => l.reduce((a, [v, q]) => (n >= v ? q : a), 0);
export const ESCS: Esk[] = [
  {
    k: 'corpo',
    e: 'ciborgue',
    t: 'Corpo Robótico',
    q: (n) => Math.ceil(n / 2),
    x: 'Uma modificação a cada nível ímpar',
    o: [
      [
        'Autodestruição',
        'Ação: explode em 30 segundos. 10d10 de fogo a 15 m, Destreza para metade. Você falha e leva o dobro.',
      ],
      ['Baú secreto', 'Um compartimento de 30 cm que ninguém acha sem te desmontar.'],
      [
        'Broca',
        'Ação bônus: abre um buraco de 3 m de raio e 30 cm de fundo em rocha a cada 12 segundos.',
      ],
      [
        'Farol especial',
        'Ação bônus: ilumina 9 m, ou cega alguém a 1,5 m que falhe em Constituição.',
      ],
      ['Hélice', 'Ação bônus: plana a 1,5 m do chão. Reação: nenhuma queda te machuca.'],
      [
        'Holograma',
        'Ação bônus: solta uma parte do corpo que projeta uma cópia sua por 24 horas. Você vê e ouve por ela. Investigação CD 15 para perceber.',
      ],
      ['Mãos auxiliares', 'Ação bônus: duas mãozinhas com 9 m de alcance e 10 kg cada.'],
      ['Membros remotos', 'Braços e pernas saltam até 12 m e voltam com a ação bônus, a até 36 m.'],
      [
        'Morte forjada',
        'Ação: por 1 hora, ninguém distingue você de um morto. Fica cego e parado.',
      ],
      ['Parte localizadora', 'Ação bônus: solta um pedaço que manda sinal só para você, até 9 km.'],
      [
        'Pernas adaptáveis',
        'Ação bônus: viram esteiras que escalam, ou esticam 3 m e deslocam 12 m. Terreno difícil não atrapalha.',
      ],
      ['Sonar', 'Ação bônus, com concentração: sente tudo a 6 m sem precisar ver.'],
    ],
  },
  {
    k: 'guerra',
    e: 'ciborgue',
    t: 'Guerreiro da Ciência',
    q: deg([[3, 1]]),
    x: 'Uma parte para sempre',
    o: [
      [
        'Giga-Arm',
        'Braço gigante. Reação: +1 na CR e absorve 10 vezes a proficiência, depois para por 8 horas. Agarra em vez de ferir, com 2d6 por turno, e arremessa a 6 m por 2d12. Seu soco vira 1d12 e você treina Força.',
      ],
      [
        'Mega-Head',
        'Cabeça de computador. Lê a ficha criminal de quem vê, invade robôs a 9 m (Sabedoria CD 10 + ND), acerta 3 ataques por dia sem rolar e tem a proficiência em dobro em Percepção e Investigação pela visão.',
      ],
      [
        'Proto-Body',
        'Uma parte vira um robozinho: CR 12, 20 PV, 9 m, mais voo, nado ou escalada. Você vê e ouve por ele. Bate 1d12 + 3 elétrico com +5 e usa Metralhadora e Lança-Chamas 3 vezes por dia, com metade do dano.',
      ],
    ],
  },
  {
    k: 'postura',
    e: 'espadachim',
    t: 'Posturas aprendidas',
    q: deg([
      [1, 1],
      [3, 2],
      [6, 3],
      [9, 4],
      [15, 5],
    ]),
    x: 'Uma por número de espadas. A postura em uso você troca em Postura',
    o: [
      [
        'Ittoryu',
        '1 espada. Traço: em duelo, sem mais ninguém a 3 m, +2 no acerto e +3 no dano. Manobras: ataque de oportunidade com a reação, e vantagem no próximo golpe se andar 3 m, com a ação bônus.',
      ],
      [
        'Nitoryu',
        '2 espadas. Traço: o golpe também pega todos a 1,5 m, só com o dado da arma. Manobras: 1,5 m a mais de alcance, com a ação bônus, e bater em quem te acertou, com a reação.',
      ],
      [
        'Santoryu',
        '3 espadas. Traço: com 3 inimigos ou mais a 1,5 m, +5 na CR contra eles. Manobras: quem você acertou tem desvantagem para atacar outros, com a ação bônus, e bater em quem errou você, com a reação.',
      ],
      [
        'Yontoryu',
        '4 espadas. Traço: o golpe corta a 6 m. Manobras: o próximo aliado a atacar o alvo tem vantagem, com a ação bônus, e um ataque a mais com a reação.',
      ],
      [
        'Rokutoryu',
        '6 espadas. Traço: terreno difícil não atrasa, e você escala e anda no teto por 1 minuto. Manobras: derrubar o alvo com a ação bônus, e deslocamento de 15 m com a reação.',
      ],
      [
        'Hattoryu',
        '8 espadas. Traço: quem te bate de perto leva 1d4. Manobras: empurrar 3 m com a ação bônus, e mandar um aliado andar metade do movimento com a reação.',
      ],
      [
        'Kyutoryu',
        '9 espadas. Traço: quem chega, começa ou termina o turno a 1,5 m leva 1d6. Manobras: quem te atacou fica Amedrontado, com a reação, e +1d12 no golpe com a ação bônus.',
      ],
    ],
  },
  {
    k: 'empunha',
    e: 'espadachim',
    t: 'Empunhadura',
    q: deg([
      [3, 1],
      [14, 2],
    ]),
    x: 'As duas no nível 14',
    o: [
      [
        'Lâmina Forte',
        'Para espada sem Acuidade. Técnicas em linha, cone, esfera ou cilindro ganham 3 m. O dado da arma vira 1d10, se for menor.',
      ],
      [
        'Lâmina Gentil',
        'Para espada com Acuidade. +1 no acerto das técnicas e um ataque a mais com a ação bônus.',
      ],
    ],
  },
  {
    k: 'marca',
    e: 'espadachim',
    t: 'Estilo Especial',
    q: deg([[3, 1]]),
    x: 'Sua marca. Pode trocar a cada nível',
    o: [
      ['1 espada', 'Dano máximo em uma técnica de Ittoryu por dia.'],
      ['2 espadas', 'Dano máximo em uma técnica de Nitoryu por dia.'],
      ['3 espadas', 'Dano máximo em uma técnica de Santoryu por dia.'],
      ['4 espadas', 'Dano máximo em uma técnica de Yontoryu por dia.'],
      ['6 espadas', 'Dano máximo em uma técnica de Rokutoryu por dia.'],
      ['8 espadas', 'Dano máximo em uma técnica de Hattoryu por dia.'],
      ['9 espadas', 'Dano máximo em uma técnica de Kyutoryu por dia.'],
    ],
  },
  {
    k: 'aptidao',
    e: 'guerrilheiro',
    t: 'Aptidões Bélicas',
    q: deg([
      [1, 1],
      [5, 4],
      [10, 7],
    ]),
    x: 'Só uma funciona por turno',
    o: [
      [
        'Mestre Açoitador',
        'Chicote. Ação bônus: em vez de ferir, agarra alguém até Médio, que tem desvantagem para escapar. Reação: bate em quem entra ou sai do alcance.',
      ],
      [
        'Mestre Ardiloso',
        'Adaga, kogatana ou kunai. +2 na CR com duas delas. No crítico, rola os dados da arma 4 vezes.',
      ],
      ['Mestre Arqueiro', 'Arco. +3 no acerto e +1 no dano. Ignora cobertura parcial.'],
      [
        'Mestre Atirador',
        'Pistola ou mosquete. Ação bônus: empurra alguém de perto e atira nele com vantagem. Abre mão de metade do movimento para não ser surpreendido e atirar com a reação.',
      ],
      [
        'Mestre Bárbaro',
        'Montante, kanabo, machado grande ou martelo. +1 no acerto e +3 no dano. Uma vez por turno, −5 no acerto por +10 no dano.',
      ],
      [
        'Mestre Espadachim',
        'Katana, daito, rapieira ou sabre. +1 na CR, +2 no acerto e +2 no dano.',
      ],
      [
        'Mestre Lanceiro',
        'Bastão, foice, lança ou tridente. +1 na CR. Ação bônus: golpeia todos a 1,5 m, só com o dado da arma.',
      ],
    ],
  },
  {
    k: 'efeito',
    e: 'guerrilheiro',
    t: 'Efeitos especiais',
    q: deg([
      [3, 2],
      [6, 4],
      [10, 6],
    ]),
    x: 'Um por técnica',
    o: [
      ['Técnica Cuidadosa', '1 PE: poupa do efeito um número de criaturas igual à sua Destreza.'],
      ['Técnica Distante', '2 PE: dobra o alcance.'],
      ['Técnica Escondida', '1 PE: ninguém sabe de onde veio.'],
      ['Técnica Favorável', '2 PE: ataca com vantagem.'],
      ['Técnica Potencializada', 'PE iguais ao grau: dano máximo.'],
      [
        'Técnica Rápida',
        'PE iguais ao grau: de Ação para Ação Bônus. Dá para usar duas técnicas no turno.',
      ],
    ],
  },
  {
    k: 'posicao',
    e: 'lutador',
    t: 'Posições de Luta',
    q: deg([
      [3, 2],
      [6, 4],
      [8, 6],
      [10, 8],
    ]),
    x: 'Uma por turno. Duas no nível 10',
    o: [
      [
        'Castigo de Ferro',
        'Aliado a 1,5 m foi atacado corpo a corpo? Por 1 PE, você soca o agressor.',
      ],
      [
        'Descuidado',
        'Vantagem corpo a corpo no seu turno. Em troca, todos têm vantagem contra você até o próximo.',
      ],
      [
        'Destruidor de Paredes',
        'Dano em dobro em estruturas. Na Investida, por 1 PE, +2 no acerto, e a parede leva o triplo.',
      ],
      ['Fanático', 'Imune a Amedrontado, Atordoado, Letárgico e Sonolento.'],
      ['Foco de Batalha', 'Uma vez por rodada, levar dano devolve 1 PE. São 2 no nível 10.'],
      ['Lutador Feroz', '+1d6 em cada soco.'],
      ['Músculo de Aço', 'Resistência a concussão, corte e perfuração. Fica sem reação.'],
      ['Tiro de Meta', 'Crítico de 18 a 20 em quem está Caído.'],
    ],
  },
  {
    k: 'arte',
    e: 'ninja',
    t: 'Arte Ninja',
    q: (n) => Math.min(10, n),
    x: 'Um truque por nível',
    o: [
      ['Ação Rápida', 'Ação bônus para Disparada ou Esconder.'],
      ['Andarilho de Telhados', 'Escala sem custo e anda no teto por 1 minuto, por 1 PE.'],
      ['Desengajar', 'Ação bônus: anda sem provocar nenhuma reação.'],
      ['Ervas Medicinais', 'Ação: cura 2d10 + nível. Uma vez por dia.'],
      ['Escapar', 'Ação bônus para se soltar: corda na disputa, rede CD 15, algema CD 22.'],
      [
        'Levantar-se Rapidamente',
        'Caiu? Levanta com a reação, gastando metade do próximo movimento.',
      ],
      ['Mira Parada', 'Ação bônus, sem andar no turno: vantagem no próximo ataque.'],
      ['Movimentação Rápida', 'Desloca 15 m sem carga pesada.'],
      [
        'Passar por Inimigo',
        'Atravessa o espaço dele, com Acrobacia contra Acrobacia ou Atletismo.',
      ],
      ['Queda Suave', 'Reação: tira 5 vezes o nível do dano de queda.'],
    ],
  },
  {
    k: 'way',
    e: 'okama',
    t: 'Okama Way',
    q: deg([[3, 1]]),
    x: 'Escolha de novo a cada descanso longo',
    o: [
      [
        'Amizade',
        'Ação bônus: um aliado a 9 m cura 3d12 ou ignora a exaustão no encontro. No começo da luta, 10 de vida temporária por aliado, até 60. Quem ataca um amigo a 6 m de você tem desvantagem.',
      ],
      [
        'Amor',
        'Crítico com 19 ou 20 contra hostis. Pode usar Protegendo um Amigo em si. Depois do soco, outro com a ação bônus.',
      ],
    ],
  },
  {
    k: 'modo',
    e: 'rokushiki',
    t: 'Arma Viva',
    q: deg([[3, 1]]),
    x: 'Troca com a ação bônus',
    o: [
      [
        'Modo Assassino',
        'Por 1 PE, +1d10 no soco. No nível 5, vantagem se um aliado está colado no alvo. No 7, por 2 PE, técnicas com crítico de 18 a 20.',
      ],
      [
        'Modo Assalto',
        'Desloca 12 m, ou 15 m no nível 10. No 5, técnicas sem dano custam 2 PE a menos. No 7, com mais da metade da energia, Soru e Geppo saem de graça.',
      ],
    ],
  },
];
