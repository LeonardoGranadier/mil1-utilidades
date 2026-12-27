import { type ToolSeoContent } from './shared';

export const CONTENT: Record<string, ToolSeoContent> = {
  'investidor/visao-geral': {
    intro: [
      'Ferramentas gratuitas para consultar ações, fundos imobiliários (FIIs), ETFs e BDRs negociados na B3 pelo código do ativo (ticker), sem cadastro.',
      'Consulte a cotação de um ativo, compare até 5 lado a lado ou veja as maiores altas, maiores baixas e ações mais negociadas do dia. Os dados vêm da brapi.dev, com até 30 minutos de atraso, e servem para consulta: não são recomendação de investimento.',
    ],
    steps: ['Escolha a ferramenta.', 'Digite o ticker (ex.: PETR4, HGLG11) ou escolha o tipo de ranking.', 'Consulte os dados.'],
    faq: [
      {
        question: 'O que é um ticker?',
        answer:
          'É o código do ativo na bolsa: quatro letras da empresa ou do fundo e um número da classe. PETR3 são ações ordinárias da Petrobras, PETR4 as preferenciais, e os fundos imobiliários costumam terminar em 11 (HGLG11).',
      },
      {
        question: 'A cotação é em tempo real?',
        answer:
          'Não. A cotação pode ter até 30 minutos de atraso. Fora do horário do pregão, aparecem os dados da última sessão.',
      },
    ],
    related: ['investidor/cotacao-b3', 'investidor/comparador-b3', 'investidor/ranking-b3'],
  },
  'investidor/cotacao-b3': {
    intro: [
      'Consulte o preço de uma ação, FII, ETF ou BDR da B3 pelo ticker: preço atual, variação do dia, mínima e máxima do dia e fechamento anterior. Para ações, aparecem também o P/L (preço sobre lucro) e o LPA (lucro por ação).',
      'Letras minúsculas e espaços em volta do código são aceitos: "petr4" funciona.',
    ],
    steps: ['Digite o ticker, como PETR4, VALE3 ou HGLG11.', 'Clique em consultar.'],
    faq: [
      {
        question: 'Por que o P/L não aparece?',
        answer:
          'P/L e LPA dependem do lucro de uma empresa. Fundos imobiliários, ETFs e alguns outros ativos não têm esse dado, e então os campos ficam de fora.',
      },
      {
        question: 'Dá para consultar o Ibovespa ou ações dos Estados Unidos?',
        answer:
          'Não. A ferramenta consulta ativos negociados na B3 pelo ticker. Índices, como o Ibovespa, ficam de fora. Para empresas estrangeiras, use o BDR negociado aqui, como AAPL34 para a Apple.',
      },
      {
        question: 'A cotação é em tempo real?',
        answer:
          'Não. A cotação pode ter até 30 minutos de atraso. Fora do horário do pregão, aparecem os dados da última sessão.',
      },
    ],
    related: ['investidor/comparador-b3', 'investidor/ranking-b3', 'matematica-financas/juros-compostos'],
  },
  'investidor/comparador-b3': {
    intro: [
      'Compare de 2 a 5 ativos da B3 numa tabela: preço, variação do dia e P/L de cada um, lado a lado. Funciona com ações, FIIs, ETFs e BDRs.',
      'Tickers repetidos são considerados uma vez só. Se algum código não existir, a mensagem diz qual.',
    ],
    steps: ['Digite os tickers (comece com 2 e adicione até 5).', 'Clique em comparar.'],
    faq: [
      {
        question: 'Por que aparece "—" na coluna P/L?',
        answer: 'O ativo não tem lucro para calcular o P/L. É o caso de FIIs e ETFs, por exemplo.',
      },
      {
        question: 'Dá para comparar o desempenho em meses ou anos?',
        answer:
          'Não. A comparação usa a cotação atual e a variação do dia. Para simular o crescimento de um valor ao longo do tempo, use a calculadora de juros compostos.',
      },
    ],
    related: ['investidor/cotacao-b3', 'investidor/ranking-b3', 'matematica-financas/juros-compostos'],
  },
  'investidor/ranking-b3': {
    intro: [
      'Veja as ações da B3 que mais subiram, mais caíram ou foram mais negociadas no dia. A lista mostra os 10 primeiros, com opção de ver até 20, com preço e variação de cada ação.',
      'Nas altas e baixas, ficam de fora as ações com menos de 100 mil papéis negociados no dia. Sem esse filtro, ações quase sem negócios apareceriam no topo com saltos de preço que não refletem o mercado.',
    ],
    steps: ['Escolha entre maiores altas, maiores baixas ou mais negociadas.', 'Clique em consultar.', 'Se quiser, clique em ver todos para ampliar a lista.'],
    faq: [
      {
        question: 'O ranking inclui FIIs e ETFs?',
        answer:
          'Não. O ranking considera só ações. O mercado fracionário (códigos terminados em F, como PETR4F) também fica de fora, porque repetiria a mesma ação.',
      },
      {
        question: 'Como é medido "mais negociadas"?',
        answer:
          'Pela quantidade de ações negociadas no dia, não pelo valor em reais. Por isso, uma ação barata pode aparecer na frente de uma mais cara que movimentou mais dinheiro.',
      },
      {
        question: 'Por que a lista tem menos de 10 ações?',
        answer:
          'Em dias calmos, poucas ações passam do volume mínimo nas altas ou nas baixas, e a lista mostra só as que passaram.',
      },
    ],
    related: ['investidor/cotacao-b3', 'investidor/comparador-b3', 'matematica-financas/porcentagem'],
  },
};
