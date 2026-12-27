import { LOCAL_UTILITY_FAQ, DECIMAL_INPUT_FAQ, type ToolSeoContent } from './shared';

export const CONTENT: Record<string, ToolSeoContent> = {
  'matematica-financas/taxas-do-dia': {
    intro: [
      'Veja em uma tela só as taxas que mexem com o seu dinheiro: Selic, CDI, rendimento da poupança, inflação de 12 meses e dólar oficial.',
      'Traz também o que o mercado espera para a Selic e a inflação, segundo o boletim Focus do Banco Central.',
    ],
    steps: ['Abra a ferramenta: as taxas são buscadas na hora.', 'Confira a data de cada número.', 'Veja a previsão do mercado no fim da tela.'],
    faq: [
      {
        question: 'Por que o dólar é diferente do da casa de câmbio?',
        answer: 'Este é o PTAX, a média oficial do Banco Central, usada em contratos. Quem compra dólar ou usa cartão no exterior paga também a margem da empresa e o IOF.',
      },
      {
        question: 'Qual a diferença entre Selic e CDI?',
        answer: 'A Selic é a taxa básica de juros, definida pelo Banco Central. O CDI é a taxa dos empréstimos entre bancos, fica bem perto dela e serve de base para o rendimento de CDBs.',
      },
      {
        question: 'Por que alguns números são de dias atrás?',
        answer: 'O Banco Central publica em dias úteis, e algumas séries saem um ou dois dias depois. A inflação sai uma vez por mês.',
      },
    ],
    related: ['matematica-financas/poupanca-ou-cdb', 'matematica-financas/correcao-inflacao', 'utilitarios/conversor-moedas'],
  },
  'matematica-financas/poupanca-ou-cdb': {
    intro: [
      'Compare quanto um valor rende na poupança e em um CDB, já com o imposto de renda descontado e com as taxas atuais do Banco Central.',
      'A ferramenta mostra também a partir de qual porcentagem do CDI o CDB passa a ganhar da poupança.',
    ],
    steps: ['Digite o valor e por quantos meses ele vai ficar guardado.', 'Informe quanto o CDB paga do CDI, como 100%.', 'Clique em comparar.'],
    faq: [
      {
        question: 'Quanto de imposto o CDB paga?',
        answer: 'Só sobre o rendimento, e menos com o tempo: 22,5% até 180 dias, 20% até 360, 17,5% até 720 e 15% acima disso. Resgates antes de 30 dias pagam também IOF, que a ferramenta não calcula.',
      },
      {
        question: 'Como a poupança rende?',
        answer: 'Com a Selic acima de 8,5% ao ano, 0,5% ao mês mais a TR. Com a Selic em 8,5% ou menos, 70% da Selic mais a TR. Ela só rende na data de aniversário: quem saca antes perde o rendimento do mês.',
      },
      {
        question: 'E a LCI e a LCA?',
        answer: 'Não entram nesta conta. Pela Lei 15.588/2026, quem aplicar nelas a partir de 2027 paga 5% de imposto de renda sobre o rendimento.',
      },
      {
        question: 'O resultado é garantido?',
        answer: 'Não. A conta supõe que as taxas de hoje não mudem, e elas mudam. É uma simulação, não uma recomendação de investimento.',
      },
    ],
    related: ['matematica-financas/taxas-do-dia', 'matematica-financas/juros-compostos', 'matematica-financas/correcao-inflacao'],
  },
  'matematica-financas/correcao-inflacao': {
    intro: [
      'Descubra quanto um valor antigo vale hoje, corrigido pela inflação. Informe o valor, o mês e o ano, e escolha entre o IPCA, a inflação oficial do Brasil, e o IGP-M, usado em muitos contratos de aluguel.',
      'Os índices vêm do Banco Central. O cálculo multiplica a variação de cada mês, do mês inicial até o último índice divulgado, contando os dois.',
    ],
    steps: ['Digite o valor em reais.', 'Escolha o índice, o mês e o ano do valor.', 'Clique em corrigir valor.'],
    faq: [
      {
        question: 'Por que o resultado não vai até o mês atual?',
        answer:
          'Porque o índice de um mês só sai depois que o mês acaba (o IGP-M costuma sair antes, no fim do próprio mês). O resultado mostra até qual mês a conta foi.',
      },
      {
        question: 'Por que só a partir de julho de 1994?',
        answer:
          'Foi quando o real começou a circular. Para datas anteriores seria preciso converter também a moeda da época, como o cruzeiro real, e a ferramenta não faz isso.',
      },
      {
        question: 'Posso usar para reajustar o aluguel?',
        answer:
          'Como referência, sim: o resultado também mostra a variação dos últimos 12 meses do índice escolhido. O reajuste que vale é o do contrato, que define o índice e o mês de referência.',
      },
      DECIMAL_INPUT_FAQ,
    ],
    related: ['matematica-financas/juros-compostos', 'matematica-financas/porcentagem', 'utilitarios/conversor-moedas'],
  },
  'matematica-financas/regra-de-tres': {
    intro: [
      'Resolva uma regra de três simples, direta ou inversa: informe três valores e descubra o quarto. A tela segue a leitura clássica: A está para B, assim como C está para X.',
      'Serve para adaptar receitas, converter quantidades, calcular preço por quantidade, consumo de combustível ou o tempo de uma tarefa com mais ou menos pessoas.',
    ],
    steps: [
      'Escolha o tipo de proporção: direta (quanto mais, mais) ou inversa (quanto mais, menos).',
      'Preencha A, B e C.',
      'Clique em calcular para ver o valor de X.',
    ],
    faq: [
      {
        question: 'Como sei se a regra de três é direta ou inversa?',
        answer:
          'Se uma grandeza aumenta e a outra também aumenta, é direta: se 2 kg custam R$ 10, 5 kg custam R$ 25. Se uma aumenta e a outra diminui, é inversa: se 4 pedreiros levam 6 dias, 8 pedreiros levam 3 dias.',
      },
      {
        question: 'Qual é a conta feita?',
        answer: 'Na direta, X = B × C ÷ A. Na inversa, X = A × B ÷ C. A divisão por zero é recusada com uma mensagem.',
      },
      DECIMAL_INPUT_FAQ,
      LOCAL_UTILITY_FAQ,
    ],
    related: ['matematica-financas/porcentagem', 'matematica-financas/media', 'matematica-financas/calculadora-cientifica'],
  },
  'matematica-financas/media': {
    intro: [
      'Calcule a média simples de uma lista de números ou a média ponderada, em que cada valor tem um peso. Útil para calcular a média de notas da escola ou da faculdade, a média de gastos do mês ou de vendas.',
      'Na média simples, cole os números separados por vírgula, espaço ou ponto e vírgula. Na ponderada, digite um par "valor,peso" por linha.',
    ],
    steps: [
      'Escolha média simples ou média ponderada.',
      'Digite os números (ou os pares valor e peso, um por linha).',
      'Clique em calcular.',
    ],
    faq: [
      {
        question: 'Como calcular a média ponderada de notas?',
        answer:
          'Multiplique cada nota pelo seu peso, some tudo e divida pela soma dos pesos. Uma prova com nota 7 e peso 2 e outra com nota 9 e peso 3 dão média (7×2 + 9×3) ÷ 5 = 8,2. Na ferramenta, basta digitar "7,2" numa linha e "9,3" na outra.',
      },
      {
        question: 'E se as notas tiverem casas decimais?',
        answer:
          'Na média simples, separe os números por espaço ou ponto e vírgula: "7,5 8,5 9" ou "7,5; 8,5; 9". Na ponderada, use ponto e vírgula entre o valor e o peso: "7,5;2".',
      },
      LOCAL_UTILITY_FAQ,
    ],
    related: ['matematica-financas/porcentagem', 'matematica-financas/regra-de-tres', 'matematica-financas/calculadora-cientifica'],
  },
  'matematica-financas/calculadora-cientifica': {
    intro: [
      'Uma calculadora científica online, com as quatro operações e as funções mais usadas: seno, cosseno, tangente, raiz quadrada, quadrado, potência (xʸ), logaritmo na base 10 (log), logaritmo natural (ln), inverso (1/x) e as constantes π e e.',
      'Os ângulos podem estar em graus ou em radianos; a calculadora começa em graus. Contas impossíveis, como divisão por zero ou raiz de número negativo, mostram "Erro".',
    ],
    steps: [
      'Digite um número pelos botões.',
      'Toque numa função (sin, √, log…) para aplicá-la na hora ao número do visor, ou num operador para continuar a conta.',
      'Toque em = para ver o resultado e em C para recomeçar.',
    ],
    faq: [
      {
        question: 'Como alterno entre graus e radianos?',
        answer: 'Toque no botão DEG/RAD. O modo atual aparece no topo do visor. Em graus, sin 30 dá 0.5 (o visor usa ponto como separador decimal).',
      },
      {
        question: 'A calculadora respeita a ordem das operações?',
        answer:
          'Não: as contas são feitas na ordem em que você digita, como numa calculadora de mesa comum. 2 + 3 × 4 dá 20, porque 2 + 3 é resolvido antes. Para obter 14, faça 3 × 4 primeiro e some 2 depois.',
      },
      LOCAL_UTILITY_FAQ,
    ],
    related: ['matematica-financas/porcentagem', 'matematica-financas/regra-de-tres', 'matematica-financas/juros-compostos'],
  },
  'matematica-financas/desconto': {
    intro: [
      'Calcule quanto fica um produto com desconto ou descubra quantos por cento de desconto uma loja está dando de verdade, a partir do preço "de" e do preço "por".',
      'O resultado mostra o preço final, quanto você economiza em reais e a porcentagem de desconto.',
    ],
    steps: [
      'Escolha o que você sabe: o preço original e a % de desconto, ou o preço original e o preço final.',
      'Preencha os dois valores.',
      'Clique em calcular.',
    ],
    faq: [
      {
        question: 'Como calcular a porcentagem de desconto?',
        answer:
          'Subtraia o preço final do preço original, divida pelo preço original e multiplique por 100. De R$ 200 por R$ 150, a economia é de R$ 50, ou seja, 25% de desconto.',
      },
      {
        question: 'Dois descontos de 10% somam 20%?',
        answer:
          'Não. O segundo desconto é aplicado sobre o preço que já tem o primeiro: R$ 100 com 10% vira R$ 90, e com mais 10% vira R$ 81, um desconto total de 19%. Para conferir, calcule o primeiro desconto e use o preço final como preço original do segundo.',
      },
      DECIMAL_INPUT_FAQ,
      LOCAL_UTILITY_FAQ,
    ],
    related: ['matematica-financas/porcentagem', 'matematica-financas/margem-markup', 'utilitarios/conversor-moedas'],
  },
  'matematica-financas/margem-markup': {
    intro: [
      'Calcule a margem de lucro e o markup de um produto a partir do custo e do preço de venda, ou descubra o preço de venda necessário para atingir uma margem ou um markup que você definiu.',
      'Margem e markup costumam ser confundidos, mas não são a mesma coisa: margem é o lucro em relação ao preço de venda, e markup é o lucro em relação ao custo.',
    ],
    steps: [
      'Escolha o cálculo: margem e markup a partir de custo e preço, preço a partir de uma margem-alvo ou preço a partir de um markup-alvo.',
      'Informe o custo e o segundo valor pedido.',
      'Clique em calcular.',
    ],
    faq: [
      {
        question: 'Qual é a diferença entre margem e markup?',
        answer:
          'Um produto que custa R$ 60 e é vendido por R$ 100 dá R$ 40 de lucro. A margem é 40 ÷ 100 = 40% (sobre o preço) e o markup é 40 ÷ 60 ≈ 66,67% (sobre o custo). Os dois descrevem o mesmo lucro, só mudam a base.',
      },
      {
        question: 'Aplicar 40% sobre o custo dá 40% de margem?',
        answer:
          'Não. Um custo de R$ 60 com markup de 40% dá preço de R$ 84, que é uma margem de só 28,6%. Para ter 40% de margem, o preço precisa ser R$ 100. Uma margem de 100% ou mais é impossível, e a ferramenta avisa.',
      },
      DECIMAL_INPUT_FAQ,
      LOCAL_UTILITY_FAQ,
    ],
    related: ['matematica-financas/desconto', 'matematica-financas/porcentagem', 'matematica-financas/juros-simples'],
  },
  'matematica-financas/juros-simples': {
    intro: [
      'Calcule os juros simples sobre um valor: informe o valor inicial, a taxa por período e o número de períodos, e veja o total de juros e o montante final.',
      'Nos juros simples, a taxa incide sempre sobre o valor inicial, então os juros são iguais em todo período. A fórmula é J = C × i × t.',
    ],
    steps: [
      'Informe o valor inicial em reais.',
      'Informe a taxa por período (em %) e o número de períodos, na mesma unidade de tempo.',
      'Clique em calcular para ver os juros e o total.',
    ],
    faq: [
      {
        question: 'Qual é a diferença entre juros simples e compostos?',
        answer:
          'Nos simples, os juros não rendem juros: R$ 1.000 a 1% ao mês por 12 meses rendem R$ 120. Nos compostos, cada mês rende sobre o total acumulado, e o mesmo exemplo rende R$ 126,83. A diferença cresce bastante em prazos longos.',
      },
      {
        question: 'A taxa é mensal e o prazo em anos. Como faço?',
        answer:
          'Converta para a mesma unidade antes: a ferramenta não converte sozinha. Com taxa mensal, informe o prazo em meses (2 anos = 24 meses).',
      },
      DECIMAL_INPUT_FAQ,
      LOCAL_UTILITY_FAQ,
    ],
    related: ['matematica-financas/juros-compostos', 'matematica-financas/financiamento', 'matematica-financas/porcentagem'],
  },
  'matematica-financas/juros-compostos': {
    intro: [
      'Calcule os juros compostos, os "juros sobre juros", de um valor aplicado ou de uma dívida: informe o valor inicial, a taxa por período e o número de períodos, e veja o total de juros e o montante final. Se você guarda um pouco todo mês, informe também o depósito por período.',
      'A fórmula usada é M = C × (1 + i)ᵗ. É assim que rendem a poupança, o CDB e o Tesouro Direto, e é assim que crescem as dívidas de cartão e de cheque especial.',
    ],
    steps: [
      'Informe o valor inicial em reais.',
      'Informe a taxa por período (em %) e o número de períodos, na mesma unidade de tempo.',
      'Clique em calcular para ver os juros e o total.',
    ],
    faq: [
      {
        question: 'Quanto rendem R$ 1.000 a 1% ao mês?',
        answer:
          'Em 12 meses, o total chega a R$ 1.126,83. Em 10 anos (120 meses), passa de R$ 3.300, mais que o triplo, sem nenhum depósito adicional. É o efeito dos juros sobre juros.',
      },
      {
        question: 'Como converto uma taxa anual em mensal?',
        answer:
          'Nos juros compostos, não basta dividir por 12. A taxa mensal equivalente é (1 + taxa anual)^(1/12) − 1: 12% ao ano equivalem a cerca de 0,95% ao mês, e não 1%.',
      },
      {
        question: 'Dá para simular depósitos mensais?',
        answer:
          'Sim: preencha o depósito por período, com a taxa mensal e o prazo em meses. A conta supõe que cada depósito é feito no fim do mês. Ela não considera imposto de renda nem taxas de administração.',
      },
      DECIMAL_INPUT_FAQ,
    ],
    related: ['matematica-financas/juros-simples', 'matematica-financas/financiamento', 'investidor/cotacao-b3'],
  },
  'matematica-financas/financiamento': {
    intro: [
      'Simule a parcela de um financiamento ou empréstimo com parcelas fixas pela Tabela Price, o sistema usado na maioria dos empréstimos pessoais, consignados e financiamentos de veículos no Brasil.',
      'Informe o valor financiado, a taxa de juros por parcela (normalmente ao mês) e o número de parcelas. O resultado mostra a parcela fixa, o total pago e quanto disso é juros.',
    ],
    steps: [
      'Informe o valor financiado (sem a entrada).',
      'Informe a taxa de juros por parcela, em %, e o número de parcelas.',
      'Clique em calcular.',
    ],
    faq: [
      {
        question: 'Quanto fica a parcela de um empréstimo de R$ 20.000 em 24 vezes a 1,5% ao mês?',
        answer:
          'R$ 998,48 por mês. No fim, você paga R$ 23.963,57, dos quais R$ 3.963,57 são juros.',
      },
      {
        question: 'Por que a parcela do banco é maior que a da simulação?',
        answer:
          'O banco costuma somar IOF, seguros e tarifas, que entram no Custo Efetivo Total (CET). Esta simulação considera só os juros. Para comparar ofertas, peça o CET mensal e use-o como taxa.',
      },
      {
        question: 'Calcula pelo sistema SAC?',
        answer:
          'Não. A ferramenta calcula só pela Tabela Price, de parcelas iguais. No SAC, comum no financiamento imobiliário, as parcelas começam mais altas e diminuem com o tempo.',
      },
      DECIMAL_INPUT_FAQ,
    ],
    related: ['matematica-financas/juros-compostos', 'matematica-financas/juros-simples', 'matematica-financas/porcentagem'],
  },
  'matematica-financas/alcool-gasolina': {
    intro: [
      'Descubra se compensa abastecer com álcool (etanol) ou gasolina. Só com os preços, a conta usa a regra dos 70%: o álcool compensa quando custa menos de 70% do preço da gasolina.',
      'Se você informar quantos quilômetros o seu carro faz por litro com cada combustível, a conta usa o consumo real no lugar dos 70% e mostra o custo por quilômetro.',
    ],
    steps: ['Digite o preço do litro do álcool e da gasolina.', 'Se souber, preencha o consumo do carro com cada um.', 'Clique em calcular.'],
    faq: [
      {
        question: 'De onde vem a regra dos 70%?',
        answer: 'O álcool rende menos por litro do que a gasolina: em média, cerca de 70%. É uma aproximação, e o número muda conforme o carro e o jeito de dirigir.',
      },
      {
        question: 'Como descubro o consumo do meu carro?',
        answer: 'Encha o tanque e zere o hodômetro parcial. No próximo abastecimento, encha de novo e divida os quilômetros rodados pelos litros que entraram. Faça isso com cada combustível.',
      },
      {
        question: 'Posso digitar o preço com três casas, como na bomba?',
        answer: 'Sim. "5,899" e "5.899" são lidos como cinco reais e oitenta e nove centavos e nove décimos.',
      },
    ],
    related: ['matematica-financas/regra-de-tres', 'matematica-financas/porcentagem', 'matematica-financas/desconto'],
  },
  'matematica-financas/dividir-conta': {
    intro: [
      'Divida a conta do bar ou restaurante entre as pessoas, com o serviço incluído. Se quiser, informe quanto foi de bebida alcoólica para quem não bebeu pagar menos.',
      'Os valores são arredondados para cima no centavo, para a soma nunca ficar menor que a conta.',
    ],
    steps: [
      'Digite o total sem o serviço, a porcentagem do serviço e quantas pessoas são.',
      'Se for o caso, marque a opção para quem não bebeu pagar menos e informe o valor da bebida.',
      'Veja quanto cada um paga e compartilhe com a turma.',
    ],
    faq: [
      {
        question: 'Os 10% são obrigatórios?',
        answer: 'Não. A taxa de serviço é opcional. Digite 0 para tirar do cálculo.',
      },
      {
        question: 'Como fica a parte de quem não bebeu?',
        answer: 'O restante da conta é dividido entre todos, e a bebida só entre quem bebeu. O serviço acompanha o consumo de cada um.',
      },
      {
        question: 'A conta já veio com os 10%. O que eu faço?',
        answer: 'Digite o total com os 10% e coloque 0 no serviço. Se separar a bebida, some os 10% ao valor dela também.',
      },
      DECIMAL_INPUT_FAQ,
    ],
    related: ['matematica-financas/porcentagem', 'utilitarios/gerador-pix', 'matematica-financas/desconto'],
  },
};
