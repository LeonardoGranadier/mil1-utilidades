import { type ToolSeoContent } from './shared';

export const CONTENT: Record<string, ToolSeoContent> = {
  'geografia/mapa-do-brasil': {
    intro: [
      'Explore o Brasil estado por estado: toque no mapa, ou escolha na lista, e veja a capital, a região, a população, a área, a densidade e o PIB de cada um dos 26 estados e do Distrito Federal.',
      'Cada estado também mostra todas as suas cidades, da mais populosa para a menos, com busca pelo nome. Os números são do IBGE e aparecem com o ano a que se referem.',
    ],
    steps: ['Toque em um estado no mapa ou escolha na lista.', 'Veja os dados do estado.', 'Se quiser, busque uma cidade ou clique em mostrar todas.'],
    faq: [
      {
        question: 'De quando são os dados?',
        answer:
          'A ferramenta pede sempre o último dado publicado pelo IBGE, e o ano aparece ao lado da população e do PIB. O PIB dos estados demora mais para sair, por isso costuma ser de alguns anos antes.',
      },
      {
        question: 'Como a densidade é calculada?',
        answer: 'Dividindo a população estimada pela área do estado. Por usar a estimativa mais recente, pode diferir um pouco da densidade do Censo.',
      },
      {
        question: 'Por que Fernando de Noronha não aparece no desenho?',
        answer:
          'As ilhas oceânicas ficam tão longe da costa que o resto do mapa teria de encolher para elas caberem. Fernando de Noronha aparece na lista de cidades de Pernambuco.',
      },
    ],
    related: ['geografia/quiz-estados', 'geografia/paises', 'utilitarios/consultar-cep'],
  },
  'geografia/quiz-estados': {
    intro: [
      'Você reconhece um estado do Brasil só pelo contorno? São 10 rodadas por partida, com quatro opções em cada uma. Depois da resposta, aparecem a capital, a região e o lugar do estado no mapa.',
      'Bom para estudar geografia, para a sala de aula ou para desafiar os amigos.',
    ],
    steps: ['Observe o contorno.', 'Escolha um dos quatro estados.', 'Veja a resposta no mapa e siga para a próxima rodada.'],
    faq: [
      {
        question: 'O mesmo estado pode cair duas vezes?',
        answer: 'Na mesma partida, não. Cada uma sorteia 10 dos 26 estados e do Distrito Federal, sem repetir.',
      },
      {
        question: 'O tamanho do desenho dá alguma pista?',
        answer: 'Não. Todos os contornos são ampliados para ocupar o mesmo espaço, então Sergipe pode parecer tão grande quanto o Amazonas.',
      },
      {
        question: 'A pontuação fica salva?',
        answer: 'Não. Ela vale só para a partida atual e some ao sair da página. O jogo funciona inteiro no seu navegador.',
      },
    ],
    related: ['geografia/quiz-bandeiras', 'geografia/mapa-do-brasil', 'geografia/paises'],
  },
  'geografia/paises': {
    intro: [
      'Escolha um país e veja a bandeira, a capital, o continente, a área, os idiomas e a moeda, junto com a população, o PIB, a expectativa de vida, a parte da população que vive em cidades e a que usa a internet.',
      'Estão aqui os 193 países que fazem parte da ONU. Dá para escolher tocando no mapa-múndi, que também abre só um continente. Se quiser descobrir um lugar novo, clique em me surpreenda.',
    ],
    steps: ['Toque no país no mapa, escolha na lista ou clique em me surpreenda.', 'Veja a bandeira e os dados.', 'Confira o ano ao lado de cada número.'],
    faq: [
      {
        question: 'De onde vêm os dados?',
        answer:
          'Capital, área, idiomas e moeda vêm do IBGE. População, PIB, expectativa de vida, população urbana e uso de internet vêm do Banco Mundial, sempre o último dado disponível.',
      },
      {
        question: 'Por que os anos são diferentes de um número para outro?',
        answer:
          'Cada país publica seus dados em um ritmo, e alguns param de publicar por anos. Por isso o ano aparece ao lado de cada número. Quando não há dado nenhum, aparece "sem dado".',
      },
      {
        question: 'Por que não encontro Taiwan, Palestina ou Vaticano?',
        answer: 'A lista segue os países-membros da ONU, a mesma usada pelo IBGE. Ela não é uma posição do site sobre o reconhecimento de nenhum território.',
      },
      {
        question: 'Como acho um país pequeno no mapa?',
        answer: 'Escolha uma parte do mapa, como Europa ou Caribe, para ver de perto. Países muito pequenos aparecem como pontos amarelos, fáceis de tocar.',
      },
      {
        question: 'De onde vêm as fronteiras do mapa?',
        answer: 'Do Natural Earth, um mapa de domínio público, na versão com o ponto de vista do Brasil. Em áreas disputadas, outros mapas podem mostrar fronteiras diferentes.',
      },
    ],
    related: ['geografia/quiz-bandeiras', 'geografia/mapa-do-brasil', 'utilitarios/conversor-moedas'],
  },
  'geografia/quiz-bandeiras': {
    intro: [
      'Quantas bandeiras você conhece? A cada partida aparecem 10, com quatro opções de país em cada uma. Depois da resposta, você vê a capital e o continente.',
      'Dá para jogar com o mundo todo ou treinar um continente de cada vez.',
    ],
    steps: ['Escolha o mundo todo ou um continente.', 'Veja a bandeira e escolha o país.', 'Confira a resposta e siga para a próxima rodada.'],
    faq: [
      {
        question: 'Quais bandeiras podem cair?',
        answer: 'As dos 193 países que fazem parte da ONU. Na mesma partida, nenhuma se repete.',
      },
      {
        question: 'E as bandeiras quase iguais?',
        answer:
          'Chade e Romênia, e também Indonésia e Mônaco, têm bandeiras praticamente idênticas. O jogo nunca coloca as duas do par entre as opções da mesma rodada.',
      },
      {
        question: 'A pontuação fica salva?',
        answer: 'Não. Ela vale só para a partida atual e some ao sair da página.',
      },
    ],
    related: ['geografia/paises', 'geografia/quiz-estados', 'geografia/mapa-do-brasil'],
  },
  'geografia/quiz-capitais': {
    intro: [
      'Teste se você sabe as capitais: do mundo todo, de um continente ou dos estados do Brasil. São 10 perguntas por partida, com quatro opções cada.',
    ],
    steps: ['Escolha de onde serão as capitais.', 'Toque na capital certa.', 'Veja a resposta e siga até o resultado.'],
    faq: [
      {
        question: 'Por que alguns lugares não aparecem?',
        answer:
          'Ficam de fora aqueles em que o nome entrega a resposta, como México, Singapura e o estado de São Paulo. Israel também fica, porque a capital é motivo de disputa internacional.',
      },
      {
        question: 'De onde vêm as capitais?',
        answer: 'Do IBGE. Quando um país tem mais de uma sede, como a Bolívia e a África do Sul, vale a que o IBGE informa.',
      },
    ],
    related: ['geografia/quiz-bandeiras', 'geografia/quiz-estados', 'geografia/paises'],
  },
  'geografia/previsao-do-tempo': {
    intro: [
      'Veja a temperatura, a sensação térmica, a umidade e o vento de agora em qualquer cidade do Brasil, com a previsão das próximas 12 horas e de 7 dias.',
      'Cada dia traz a mínima, a máxima, a chance de chuva, os milímetros esperados e o índice UV.',
    ],
    steps: ['Digite o nome da cidade.', 'Escolha a cidade na lista.', 'Veja o tempo agora, nas próximas horas e nos próximos dias.'],
    faq: [
      {
        question: 'De onde vem a previsão?',
        answer: 'Do Open-Meteo, que reúne modelos de vários serviços meteorológicos. Os números, inclusive os de agora, são calculados por modelos e podem diferir de um termômetro na rua.',
      },
      {
        question: 'O que significa a chance de chuva?',
        answer: 'É a maior probabilidade de chover em alguma hora daquele dia. Com 40%, chove em 4 de cada 10 situações parecidas. Os milímetros mostram a quantidade esperada: 1 mm é 1 litro por metro quadrado.',
      },
      {
        question: 'Serve para alertas de tempestade ou enchente?',
        answer: 'Não. Para avisos de risco, siga a Defesa Civil e o INMET. Para receber alertas no celular, envie seu CEP por SMS para 40199.',
      },
    ],
    related: ['geografia/nascer-por-do-sol', 'geografia/raio-x-municipio', 'geografia/distancia-viagem'],
  },
  'geografia/qualidade-do-ar': {
    intro: [
      'Veja se o ar está bom para respirar em qualquer cidade do Brasil, com os principais poluentes e a pior hora prevista para hoje e amanhã.',
      'Ajuda a decidir sobre exercícios ao ar livre, principalmente em dias secos ou de queimada.',
    ],
    steps: ['Digite o nome da cidade.', 'Escolha a cidade na lista.', 'Veja a classificação, o conselho e os poluentes.'],
    faq: [
      {
        question: 'Qual índice é usado?',
        answer: 'O AQI dos Estados Unidos, que vai de 0 a 500: quanto maior, pior. Ele é diferente do índice das agências ambientais brasileiras, então os números não são comparáveis.',
      },
      {
        question: 'O dado vem de um medidor na minha cidade?',
        answer: 'Não. Ele vem do modelo europeu CAMS, que calcula uma média para áreas de dezenas de quilômetros. Uma avenida movimentada ou uma queimada próxima pode estar bem pior.',
      },
      {
        question: 'O que é o PM2,5?',
        answer: 'São partículas muito finas, de fumaça e escapamento, que chegam ao fundo do pulmão. Costumam ser as que mais preocupam em época de queimadas.',
      },
    ],
    related: ['geografia/previsao-do-tempo', 'geografia/raio-x-municipio', 'geografia/nascer-por-do-sol'],
  },
  'geografia/fases-da-lua': {
    intro: [
      'Descubra em que fase a Lua está hoje, quanto dela aparece iluminado e quando são as próximas luas nova, crescente, cheia e minguante.',
      'Dá para escolher outra data: um aniversário, uma pescaria, uma noite de acampamento.',
    ],
    steps: ['A tela abre na data de hoje. Se quiser, escolha outra.', 'Veja a fase e a parte iluminada.', 'Confira as datas das próximas fases.'],
    faq: [
      {
        question: 'A fase da Lua é a mesma no mundo todo?',
        answer: 'Sim, a fase muda no mesmo instante em todo lugar. O que muda é o horário local e o lado em que ela aparece iluminada: o desenho segue a visão do hemisfério sul.',
      },
      {
        question: 'Os horários são exatos?',
        answer: 'São calculados no seu navegador. Comparados com os do Observatório Naval dos Estados Unidos em quatro anos diferentes, a diferença foi de no máximo 2 minutos.',
      },
      {
        question: 'Quanto tempo dura um ciclo da Lua?',
        answer: 'Cerca de 29 dias e meio de uma lua nova à outra. Por isso, às vezes, um mês tem duas luas cheias.',
      },
    ],
    related: ['geografia/nascer-por-do-sol', 'geografia/previsao-do-tempo', 'geografia/estacao-espacial'],
  },
  'geografia/fusos-horarios': {
    intro: [
      'Compare o horário de várias cidades do mundo ao mesmo tempo. Serve para marcar uma reunião, ligar para alguém fora do país ou saber a que horas começa um evento.',
      'O horário de verão de cada lugar entra na conta, de acordo com a data escolhida.',
    ],
    steps: ['Escolha a cidade de referência.', 'Deixe em "agora" ou informe data e hora.', 'Adicione as cidades que quer comparar.'],
    faq: [
      {
        question: 'O horário de verão é considerado?',
        answer: 'Sim, com as regras que o seu navegador conhece para cada cidade e data. Se um país mudar as regras, pode levar um tempo até o navegador ser atualizado.',
      },
      {
        question: 'O Brasil tem quantos fusos?',
        answer:
          'Quatro. O de Brasília vale para a maior parte do país. Fernando de Noronha fica uma hora à frente; Amazonas, Mato Grosso e vizinhos, uma hora atrás; o Acre e o oeste do Amazonas, duas horas atrás.',
      },
      {
        question: 'O horário de agora é exato?',
        answer: 'Ele usa o relógio do seu aparelho. Se o aparelho estiver errado, o resultado também estará.',
      },
    ],
    related: ['geografia/nascer-por-do-sol', 'geografia/paises', 'geografia/distancia-viagem'],
  },
  'geografia/coordenadas': {
    intro: [
      'Cole uma coordenada em decimal ou em graus, minutos e segundos e veja nos outros formatos, inclusive UTM. Também dá para partir do UTM.',
      'Útil para trabalhos escolares, trilhas, topografia, drones e para levar um ponto de um aplicativo para outro.',
    ],
    steps: ['Escolha o formato de entrada.', 'Digite ou cole a coordenada.', 'Copie o resultado ou abra o ponto no mapa.'],
    faq: [
      {
        question: 'Quais formatos posso colar?',
        answer: 'Decimal, como -25.4284, -49.2733 ou -25,4284; -49,2733, e graus com letras, como 25°25\'42"S 49°16\'24"W. O oeste pode ser W ou O.',
      },
      {
        question: 'Qual sistema de referência é usado?',
        answer: 'O WGS84, o mesmo do GPS. Para usos comuns, ele equivale ao SIRGAS 2000, o oficial do Brasil. Coordenadas antigas em SAD 69 ou Córrego Alegre ficam deslocadas em dezenas de metros.',
      },
      {
        question: 'Posso usar em um levantamento oficial?',
        answer: 'Não. Divisas, registros e obras precisam de um profissional habilitado e de equipamento próprio.',
      },
    ],
    related: ['geografia/perto-de-mim', 'geografia/raio-x-municipio', 'geografia/distancia-viagem'],
  },
  'geografia/comparador': {
    intro: [
      'Coloque de 2 a 4 lugares lado a lado: países, estados do Brasil ou cidades do Brasil. Você compara população, área, densidade e PIB. Entre países, também PIB por pessoa, expectativa de vida, população urbana e uso de internet.',
      'O maior valor de cada linha aparece destacado, junto com quantas vezes ele é o outro. Com 3 ou 4 lugares, a conta é com o menor deles.',
    ],
    steps: ['Escolha comparar países, estados ou cidades.', 'Escolha os lugares. Para mais de dois, clique em adicionar lugar.', 'Veja os números lado a lado, com o ano de cada um.'],
    faq: [
      {
        question: 'De onde vêm os dados?',
        answer: 'Os números dos países vêm do Banco Mundial, e a área vem do IBGE. Tudo sobre estados e cidades do Brasil vem do IBGE.',
      },
      {
        question: 'O que é densidade?',
        answer: 'É quantas pessoas vivem, em média, em cada quilômetro quadrado: a população dividida pela área.',
      },
      {
        question: 'Posso comparar uma cidade com um país?',
        answer: 'Não. As fontes e os anos são diferentes, e o PIB dos países está em dólares, enquanto o dos estados e cidades está em reais.',
      },
    ],
    related: ['geografia/paises', 'geografia/mapa-do-brasil', 'geografia/quiz-bandeiras'],
  },
  'geografia/raio-x-municipio': {
    intro: [
      'Busque uma cidade do Brasil pelo nome ou pelo código do IBGE e veja população, área, densidade, PIB, PIB por pessoa, salário médio, Ideb, escolarização, esgoto, arborização e mortalidade infantil.',
      'Aparecem também o contorno do município, as coordenadas da sede e como se chama quem nasce lá.',
    ],
    steps: ['Digite o nome da cidade ou o código do IBGE.', 'Escolha a cidade na lista.', 'Veja os números, cada um com o ano ao lado.'],
    faq: [
      {
        question: 'De onde vêm os dados?',
        answer:
          'Do IBGE, consultados na hora. Alguns são produzidos por outros órgãos e publicados pelo IBGE, como o Ideb, do Inep, e a mortalidade infantil, do Ministério da Saúde.',
      },
      {
        question: 'Por que os anos são diferentes?',
        answer:
          'Cada pesquisa tem o seu ritmo. A população é estimada todo ano, o PIB das cidades sai com cerca de dois anos de atraso, e esgoto e escolarização vêm do Censo de 2022.',
      },
      {
        question: 'O que quer dizer "sem dado"?',
        answer: 'Que o IBGE não publicou aquele número para a cidade. Acontece mais em municípios pequenos ou criados há pouco tempo.',
      },
      {
        question: 'O que é o Ideb?',
        answer: 'É a nota da educação básica, de 0 a 10. Ela junta o desempenho dos alunos em provas com a taxa de aprovação. Aqui vale a rede pública.',
      },
    ],
    related: ['geografia/comparador', 'geografia/mapa-do-brasil', 'geografia/perto-de-mim'],
  },
  'geografia/distancia-viagem': {
    intro: [
      'Veja a distância entre duas cidades do Brasil e calcule quanto custa a viagem de carro: litros, combustível, pedágio, tempo na estrada e quanto fica para cada pessoa.',
      'Já sabe quantos quilômetros são? Pule as cidades e preencha só os dados da viagem.',
    ],
    steps: ['Escolha a cidade de partida e a de chegada.', 'Confira os km de estrada e troque pelo valor do seu aplicativo de mapas, se tiver.', 'Preencha o consumo do carro, o preço do combustível e quantas pessoas vão.'],
    faq: [
      {
        question: 'A distância em km de estrada é exata?',
        answer:
          'Não. A distância em linha reta é calculada, mas os km de estrada são uma estimativa: 20% a mais que a linha reta. Em 15 viagens que comparamos, a diferença real foi de 8% a 64%. Para um valor certo, use o do seu aplicativo de mapas.',
      },
      {
        question: 'Como o custo é calculado?',
        answer:
          'Os km de estrada divididos pelo consumo do carro dão os litros. Os litros vezes o preço dão o combustível. Somamos o pedágio e dividimos pelo número de pessoas. Ida e volta dobra os km e o pedágio.',
      },
      {
        question: 'E se não houver estrada entre as cidades?',
        answer:
          'A ferramenta não sabe disso. Em partes da Amazônia e em ilhas, só se chega de barco ou avião, e o cálculo de carro não vale.',
      },
    ],
    related: ['matematica-financas/alcool-gasolina', 'matematica-financas/dividir-conta', 'geografia/raio-x-municipio'],
  },
  'geografia/perto-de-mim': {
    intro: [
      'Descubra museus, igrejas, estações, parques e outros lugares com artigo na Wikipédia, em um raio de até 10 km.',
      'Use a sua localização ou escolha uma cidade do Brasil, sem compartilhar onde você está. A lista começa pelo mais perto.',
    ],
    steps: ['Clique em usar minha localização, ou escolha um estado e uma cidade.', 'Veja a lista, do mais perto para o mais longe.', 'Toque em um lugar para ler o artigo na Wikipédia.'],
    faq: [
      {
        question: 'O que acontece com a minha localização?',
        answer:
          'Ela só é lida se você clicar no botão e permitir no navegador. O ponto é arredondado para cerca de 100 metros e enviado à Wikipédia para fazer a busca. Nós não recebemos nem guardamos a sua localização.',
      },
      {
        question: 'Por que aparecem poucos lugares na minha cidade?',
        answer: 'Só entram lugares que têm artigo na Wikipédia com a posição marcada. Em cidades menores, há poucos. Qualquer pessoa pode escrever um.',
      },
      {
        question: 'A distância é a pé ou de carro?',
        answer: 'Nenhuma das duas. É em linha reta, então o caminho de verdade costuma ser mais longo.',
      },
    ],
    related: ['geografia/mapa-do-brasil', 'geografia/nascer-por-do-sol', 'geografia/comparador'],
  },
  'geografia/nascer-por-do-sol': {
    intro: [
      'Escolha uma cidade do Brasil e uma data para ver a que horas o sol nasce e se põe, quando começa a clarear, quando termina de escurecer e quanto dura o dia.',
      'Aparecem também o dia mais longo e o mais curto do ano naquela cidade. Estão aqui os 5.571 municípios do IBGE.',
    ],
    steps: ['Escolha o estado e a cidade.', 'Deixe a data de hoje ou escolha outra.', 'Veja os horários, sempre no horário local da cidade.'],
    faq: [
      {
        question: 'Qual é a precisão dos horários?',
        answer:
          'Cerca de um minuto, para um horizonte plano. Morros, prédios e nuvens podem atrasar o sol que você vê nascer ou adiantar o que você vê se pôr.',
      },
      {
        question: 'Por que clareia antes do nascer do sol?',
        answer:
          'Porque a atmosfera espalha a luz do sol quando ele ainda está abaixo do horizonte. É o crepúsculo civil: já dá para enxergar bem sem luz artificial.',
      },
      {
        question: 'Por que o dia quase não muda de tamanho no Norte e no Nordeste?',
        answer:
          'Quanto mais perto da linha do Equador, mais parecidos são os dias o ano todo. No Sul, a diferença entre o verão e o inverno passa de três horas.',
      },
      {
        question: 'Minha localização é usada?',
        answer: 'Não. Você escolhe a cidade em uma lista, e o cálculo é feito no seu navegador, sem enviar nada.',
      },
    ],
    related: ['geografia/mapa-do-brasil', 'geografia/estacao-espacial', 'geografia/comparador'],
  },
  'geografia/clima-passado': {
    intro: [
      'Descubra como estava o tempo em uma cidade do Brasil em qualquer dia desde 1940: máxima, mínima, chuva e vento.',
      'Serve para matar a curiosidade sobre o dia do nascimento, de um casamento ou de uma viagem.',
    ],
    steps: ['Escolha a cidade.', 'Escolha o dia.', 'Veja a temperatura, a chuva e o vento daquele dia.'],
    faq: [
      {
        question: 'De onde vêm dados tão antigos?',
        answer: 'Do ERA5, um trabalho europeu que reconstrói o tempo do passado juntando medições de estações, navios, balões e satélites.',
      },
      {
        question: 'O número bate com o do termômetro da cidade?',
        answer: 'Costuma ficar perto, mas não é igual. O modelo dá um valor para uma área de alguns quilômetros.',
      },
      {
        question: 'Serve como prova de que choveu?',
        answer: 'Não. Para seguro ou processo, peça um laudo ao INMET ou a um meteorologista.',
      },
    ],
    related: ['geografia/comparar-clima', 'geografia/previsao-do-tempo', 'utilitarios/neste-dia'],
  },
  'geografia/comparar-clima': {
    intro: [
      'Compare o clima de duas cidades do Brasil: temperatura, chuva e dias chuvosos em cada mês.',
      'Ajuda a escolher a época de uma viagem ou a pensar em uma mudança de cidade.',
    ],
    steps: ['Escolha a primeira cidade.', 'Escolha a segunda.', 'Compare o resumo do ano e troque o dado para ver mês a mês.'],
    faq: [
      {
        question: 'De que período é a média?',
        answer: 'Dos últimos 10 anos completos. O período aparece embaixo do resultado.',
      },
      {
        question: 'Por que é diferente da média oficial?',
        answer: 'A média oficial do INMET usa 30 anos e uma estação. Aqui são 10 anos de um modelo, que mostra melhor o clima recente.',
      },
      {
        question: 'O que conta como dia de chuva?',
        answer: 'Um dia com pelo menos 1 mm de chuva.',
      },
    ],
    related: ['geografia/clima-passado', 'geografia/previsao-do-tempo', 'geografia/comparador'],
  },
  'geografia/altitude': {
    intro: [
      'Veja a altitude de uma cidade do Brasil ou de qualquer coordenada do mundo.',
      'A página também calcula a pressão do ar e a temperatura em que a água ferve nessa altitude.',
    ],
    steps: ['Escolha se quer procurar por cidade ou por coordenadas.', 'Escolha a cidade, ou cole a latitude e a longitude.', 'Veja a altitude, a pressão e o ponto de fervura.'],
    faq: [
      {
        question: 'Por que o pico de uma montanha aparece mais baixo?',
        answer: 'A altitude é a média de um quadrado de uns 90 metros. Em um pico estreito, a média inclui as encostas.',
      },
      {
        question: 'Por que a água ferve antes de 100 °C no alto?',
        answer: 'Com menos ar em cima, a pressão é menor e a água vira vapor com menos calor. Por isso a comida demora mais para cozinhar.',
      },
      {
        question: 'Onde encontro as coordenadas de um lugar?',
        answer: 'No aplicativo de mapas do celular, toque e segure o ponto. As coordenadas aparecem para copiar.',
      },
    ],
    related: ['geografia/coordenadas', 'geografia/raio-x-municipio', 'geografia/comparar-clima'],
  },
  'geografia/feriados-mundo': {
    intro: [
      'Consulte os feriados de cerca de 200 países, com o nome local, o dia da semana e se valem no país todo ou só em uma parte.',
      'Útil para planejar uma viagem, marcar uma reunião com outro país ou saber quando o comércio fecha.',
    ],
    steps: ['Escolha o país.', 'Digite o ano.', 'Veja a lista, com os avisos de feriado regional ou facultativo.'],
    faq: [
      {
        question: 'Todos os países estão na lista?',
        answer: 'Quase todos: são cerca de 200. Alguns, como a Índia, ainda faltam.',
      },
      {
        question: 'O que significa valer só em parte do país?',
        answer: 'Em países como Alemanha e Estados Unidos, cada estado define parte dos feriados. As siglas mostram onde ele vale.',
      },
      {
        question: 'Posso confiar em um ano distante?',
        answer: 'As datas fixas e as ligadas à Páscoa são calculadas. As que dependem de decreto ainda podem mudar.',
      },
    ],
    related: ['utilitarios/feriados', 'geografia/fusos-horarios', 'geografia/paises'],
  },
  'geografia/asteroides': {
    intro: [
      'Veja os asteroides conhecidos que passam a menos de 7,5 milhões de quilômetros da Terra nos próximos 30 dias, com data, distância, tamanho e velocidade.',
      'A distância aparece também comparada à da Lua, para dar uma ideia do que "perto" quer dizer no espaço.',
    ],
    steps: ['Veja em destaque o asteroide que passa mais perto.', 'Escolha a ordem da lista: data, distância ou tamanho.', 'Toque no nome para abrir a página dele na NASA.'],
    faq: [
      {
        question: 'Algum deles vai bater na Terra?',
        answer: 'Estar na lista não indica risco: ela mostra passagens próximas. Quem calcula a chance de impacto é a NASA, em uma lista separada, com link na página.',
      },
      {
        question: 'Por que o tamanho aparece como uma faixa?',
        answer: 'Quase nenhum asteroide pequeno teve o tamanho medido. Ele é estimado pelo brilho, e o mesmo brilho serve para um menor e claro ou para um maior e escuro.',
      },
      {
        question: 'A lista tem todos os asteroides?',
        answer: 'Só os já descobertos. Muitos dos pequenos são achados poucos dias antes ou até depois de passar.',
      },
    ],
    related: ['geografia/estacao-espacial', 'geografia/fases-da-lua', 'geografia/terremotos'],
  },
  'geografia/energia-solar': {
    intro: [
      'Descubra quantas placas solares cobririam o seu consumo, quanto espaço elas ocupam no telhado e quanta energia gerariam em cada mês na sua cidade.',
      'A conta usa a média de sol de 25 anos da NASA para o lugar, com hipóteses que aparecem na tela.',
    ],
    steps: ['Escolha a cidade.', 'Digite o consumo mensal em kWh, que está na conta de luz.', 'Se quiser, digite o preço do kWh para ver o valor da energia gerada.'],
    faq: [
      {
        question: 'Vou economizar o valor inteiro da energia gerada?',
        answer: 'Não. A conta mantém uma cobrança mínima, e parte do uso da rede é cobrada sobre a energia que você devolve a ela. A regra depende da data da instalação e da distribuidora.',
      },
      {
        question: 'O resultado serve como orçamento?',
        answer: 'Não. Sombra, inclinação, direção do telhado e o modelo das placas mudam a geração. Use a estimativa para comparar com as propostas das empresas.',
      },
      {
        question: 'O que é kWp?',
        answer: 'É a potência das placas em condições de teste. Um sistema de 3 kWp só chega perto disso com sol forte e placas frias.',
      },
    ],
    related: ['geografia/previsao-do-tempo', 'geografia/nascer-por-do-sol', 'matematica-financas/financiamento'],
  },
  'geografia/terremotos': {
    intro: [
      'Veja no mapa-múndi onde a terra tremeu nas últimas 24 horas ou nos últimos 7 dias, com a magnitude, o lugar, o horário e a profundidade de cada terremoto.',
      'Quanto maior o círculo, mais forte foi o tremor. A lista pode começar pelos mais recentes ou pelos mais fortes.',
    ],
    steps: ['Escolha o período.', 'Toque em um círculo do mapa ou em um lugar da lista.', 'Veja os detalhes e, se quiser, abra a página do USGS.'],
    faq: [
      {
        question: 'De onde vêm os dados?',
        answer:
          'Do USGS, o serviço geológico dos Estados Unidos, que acompanha terremotos do mundo todo. Os primeiros números são automáticos e podem ser revisados depois.',
      },
      {
        question: 'Por que um tremor que eu senti não aparece?',
        answer:
          'A lista mostra magnitude 2,5 ou mais nas últimas 24 horas, e 4,5 ou mais na semana. Tremores fracos fora dos Estados Unidos muitas vezes não entram no catálogo do USGS.',
      },
      {
        question: 'Posso usar como alerta de terremoto?',
        answer: 'Não. Os dados chegam depois do tremor. Em uma emergência, siga a Defesa Civil.',
      },
    ],
    related: ['geografia/estacao-espacial', 'geografia/paises', 'geografia/mapa-do-brasil'],
  },
  'geografia/estacao-espacial': {
    intro: [
      'Acompanhe ao vivo por onde passa a Estação Espacial Internacional: o país ou o mar que está embaixo dela, a altitude, a velocidade e se lá em cima é dia ou noite.',
      'A linha no mapa mostra a próxima volta. A estação dá a volta na Terra em cerca de uma hora e meia, a mais de 27 mil km/h.',
    ],
    steps: ['Abra a página e espere a estação aparecer no mapa.', 'Acompanhe os números, atualizados a cada poucos segundos.', 'Use pausar para congelar a posição.'],
    faq: [
      {
        question: 'Por que a linha da órbita é curva?',
        answer: 'A órbita é quase um círculo inclinado em volta da Terra. Esticada em um mapa plano, ela vira uma onda.',
      },
      {
        question: 'Dá para ver a estação do chão?',
        answer:
          'Dá, a olho nu, como um ponto muito brilhante cruzando o céu em poucos minutos. As melhores chances são logo depois do pôr do sol ou antes do amanhecer, com céu limpo. Esta página não calcula os horários para a sua cidade.',
      },
      {
        question: 'A página usa a minha localização?',
        answer: 'Não. Ela só consulta a posição da estação.',
      },
    ],
    related: ['geografia/terremotos', 'geografia/paises', 'geografia/quiz-bandeiras'],
  },
};
