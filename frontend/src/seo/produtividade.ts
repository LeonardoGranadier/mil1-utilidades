import { LOCAL_UTILITY_FAQ, type ToolSeoContent } from './shared';

export const CONTENT: Record<string, ToolSeoContent> = {
  'produtividade/pomodoro': {
    intro: [
      'Use a técnica Pomodoro direto no navegador: 25 minutos de foco, seguidos de 5 minutos de pausa curta. A cada 4 ciclos de foco, a pausa é longa, de 15 minutos. O timer passa sozinho de uma fase para a outra e conta os ciclos completos.',
      'Funciona sem instalar nada e sem criar conta. Os tempos são os da técnica original e não podem ser alterados.',
    ],
    steps: [
      'Clique em iniciar para começar o primeiro ciclo de foco.',
      'Trabalhe até o fim dos 25 minutos; a pausa começa automaticamente.',
      'Use pausar para interromper e reiniciar para voltar ao primeiro ciclo.',
    ],
    faq: [
      {
        question: 'O timer avisa com som quando a fase acaba?',
        answer:
          'Não. Não há som nem notificação: a fase muda na tela e o timer segue contando. Deixe a aba à vista, ou use o relógio do celular se precisar de um alarme.',
      },
      {
        question: 'Continua contando se eu mudar de aba?',
        answer:
          'Sim. O tempo é calculado pelo relógio do aparelho, então a contagem fica certa mesmo com a aba em segundo plano. Mas, se você fechar a aba ou abrir outra ferramenta do site, o Pomodoro volta para o início.',
      },
      {
        question: 'Posso mudar os 25 minutos de foco?',
        answer:
          'Não nesta ferramenta: os tempos são fixos (25, 5 e 15 minutos). Para um tempo diferente, use a contagem regressiva, que aceita qualquer número de minutos.',
      },
      LOCAL_UTILITY_FAQ,
    ],
    related: ['produtividade/contagem-regressiva', 'produtividade/cronometro', 'produtividade/calendario'],
  },
  'produtividade/cronometro': {
    intro: [
      'Cronômetro online para medir quanto tempo algo leva: uma tarefa, um exercício, uma apresentação. Mostra minutos e segundos, e passa a mostrar as horas quando a contagem chega a 1 hora.',
      'Dá para pausar e continuar de onde parou, ou zerar para começar de novo. Funciona no navegador, sem instalar nada.',
    ],
    steps: ['Clique em iniciar.', 'Use pausar para parar a contagem e continuar para retomar.', 'Clique em zerar para voltar a 00:00.'],
    faq: [
      {
        question: 'Mostra décimos de segundo ou marca voltas?',
        answer: 'Não. A contagem é em segundos inteiros, e não há marcação de voltas (parciais). Para tempos em que décimos importam, use um cronômetro dedicado.',
      },
      {
        question: 'Continua contando se eu mudar de aba?',
        answer:
          'Sim. O tempo é calculado pelo relógio do aparelho, então volta certo quando você retorna à aba. Fechar a aba ou abrir outra ferramenta do site zera o cronômetro.',
      },
      LOCAL_UTILITY_FAQ,
    ],
    related: ['produtividade/contagem-regressiva', 'produtividade/pomodoro', 'produtividade/diferenca-datas'],
  },
  'produtividade/contagem-regressiva': {
    intro: [
      'Timer de contagem regressiva: digite quantos minutos quer contar e acompanhe até chegar a zero. Serve para cozinhar, fazer uma prova cronometrada, controlar o tempo de uma fala ou de uma pausa.',
      'Aceita minutos quebrados: "1,5" são um minuto e meio, e "0,5" são 30 segundos. Durante a contagem, dá para pausar, continuar ou cancelar.',
    ],
    steps: [
      'Digite o número de minutos (o padrão é 5).',
      'Clique em iniciar.',
      'Quando chegar a zero, aparece "Tempo esgotado!" na tela.',
    ],
    faq: [
      {
        question: 'Toca um alarme quando o tempo acaba?',
        answer: 'Não. Não há som nem notificação: aparece "Tempo esgotado!" na tela. Se precisar ser avisado sem olhar, use o alarme do celular.',
      },
      {
        question: 'Posso contar segundos ou horas?',
        answer:
          'O campo é em minutos, mas aceita decimais e números grandes: "0,25" são 15 segundos, e "90" é uma hora e meia. O tempo restante aparece em horas, minutos e segundos.',
      },
      {
        question: 'Continua contando se eu mudar de aba?',
        answer:
          'Sim. O tempo é calculado pelo relógio do aparelho, então a contagem fica certa com a aba em segundo plano. Fechar a aba ou abrir outra ferramenta do site cancela a contagem.',
      },
      LOCAL_UTILITY_FAQ,
    ],
    related: ['produtividade/pomodoro', 'produtividade/cronometro', 'produtividade/conversor-unidades'],
  },
  'produtividade/diferenca-datas': {
    intro: [
      'Calcule quanto tempo há entre duas datas, em anos, meses e dias, e também o total de dias corridos. Útil para saber quantos dias faltam para uma viagem, há quanto tempo um contrato começou ou a duração de um prazo.',
      'As datas podem ser informadas em qualquer ordem: a ferramenta calcula sempre o intervalo entre a mais antiga e a mais recente.',
    ],
    steps: ['Escolha a data inicial.', 'Escolha a data final.', 'Clique em calcular.'],
    faq: [
      {
        question: 'Quantos dias faltam de 1º de janeiro até o Natal?',
        answer: 'Em 2026, são 358 dias corridos, ou 11 meses e 24 dias. O dia inicial não entra na conta; de uma data até ela mesma, o resultado é zero.',
      },
      {
        question: 'Como são contados os meses de tamanhos diferentes?',
        answer:
          'Um mês completa no dia de mesmo número do mês seguinte. Quando esse dia não existe, completa no dia seguinte, como no Código Civil (art. 132, § 3º). Por isso, de 31 de janeiro a 1º de março conta como 1 mês, e de 31 de janeiro a 28 de fevereiro são 28 dias.',
      },
      {
        question: 'Conta só dias úteis?',
        answer: 'Não, o total é em dias corridos, com sábados, domingos e feriados. Para contar só de segunda a sexta, use a ferramenta Dias úteis.',
      },
      LOCAL_UTILITY_FAQ,
    ],
    related: ['produtividade/dias-uteis', 'produtividade/calculadora-idade', 'produtividade/calendario'],
  },
  'produtividade/calculadora-idade': {
    intro: [
      'Descubra a idade exata a partir da data de nascimento, em anos, meses e dias, e quantos dias faltam para o próximo aniversário.',
      'Por padrão, a idade é calculada para hoje. Também dá para escolher outra data de referência, para saber a idade que alguém tinha ou terá num dia específico, como a data de uma inscrição ou de um concurso.',
    ],
    steps: [
      'Escolha a data de nascimento.',
      'Se quiser, escolha uma data de referência; sem ela, vale a data de hoje.',
      'Clique em calcular.',
    ],
    faq: [
      {
        question: 'Como fica a idade de quem nasceu em 29 de fevereiro?',
        answer:
          'Nos anos que não são bissextos, a pessoa completa mais um ano em 1º de março, como no Código Civil (art. 132, § 3º). A calculadora segue essa regra tanto na idade quanto na contagem para o próximo aniversário.',
      },
      {
        question: 'A data de "hoje" é a do meu aparelho?',
        answer: 'Sim. Sem data de referência, vale a data do relógio do seu aparelho. Se ela estiver errada, o resultado também fica; nesse caso, informe a data de referência.',
      },
      LOCAL_UTILITY_FAQ,
    ],
    related: ['produtividade/diferenca-datas', 'produtividade/calendario', 'produtividade/dias-uteis'],
  },
  'produtividade/dias-uteis': {
    intro: [
      'Conte quantos dias úteis, de segunda a sexta, há entre duas datas, e quantos dias de fim de semana caem no intervalo. Útil para estimar prazos de entrega, de pagamento ou de um projeto.',
      'As duas datas entram na conta: de uma segunda-feira até ela mesma, o resultado é 1 dia útil.',
    ],
    steps: ['Escolha a data inicial.', 'Escolha a data final.', 'Clique em calcular.'],
    faq: [
      {
        question: 'A contagem desconta feriados?',
        answer:
          'Não. A ferramenta conta só segunda a sexta e trata feriados como dias úteis. Janeiro de 2026, por exemplo, dá 22 dias úteis; tirando o feriado de 1º de janeiro, são 21. Para ver os feriados nacionais de um ano, use a ferramenta Feriados.',
      },
      {
        question: 'Serve para calcular prazos processuais?',
        answer:
          'Só como estimativa. Prazos legais seguem regras próprias: costumam começar no dia seguinte, não contam feriados nem dias de suspensão, e podem variar por tribunal. Confira sempre no calendário oficial.',
      },
      LOCAL_UTILITY_FAQ,
    ],
    related: ['utilitarios/feriados', 'produtividade/diferenca-datas', 'produtividade/calendario'],
  },
  'produtividade/calendario': {
    intro: [
      'Calendário online para ver um mês inteiro, com o dia de hoje destacado. Avance ou volte um mês por vez, e use o botão hoje para retornar ao mês atual.',
      'A semana começa no domingo, como nos calendários de parede mais comuns no Brasil.',
    ],
    steps: ['Abra o calendário: ele já mostra o mês atual.', 'Use as setas para ir ao mês anterior ou ao próximo.', 'Clique em hoje para voltar ao mês atual.'],
    faq: [
      {
        question: 'O calendário mostra feriados?',
        answer: 'Não. Ele mostra só os dias do mês. Para ver os feriados nacionais de um ano, use a ferramenta Feriados.',
      },
      {
        question: 'Posso baixar o calendário?',
        answer: 'Não. O calendário é só para consulta na tela, sem opção de download ou de impressão própria.',
      },
      LOCAL_UTILITY_FAQ,
    ],
    related: ['utilitarios/feriados', 'produtividade/dias-uteis', 'produtividade/diferenca-datas'],
  },
  'produtividade/conversor-unidades': {
    intro: [
      'Converta medidas entre unidades do sistema métrico e do sistema americano: comprimento (milímetro a quilômetro, polegada, pé, jarda e milha), peso (miligrama a tonelada, onça e libra), volume (mililitro, litro, metro cúbico e galão americano) e temperatura (Celsius, Fahrenheit e Kelvin).',
      'Os fatores de conversão são os oficiais: 1 polegada tem exatamente 2,54 cm, e 1 libra, 0,45359237 kg. O resultado aparece com até 6 casas decimais.',
    ],
    steps: [
      'Escolha a categoria: comprimento, peso, volume ou temperatura.',
      'Digite o valor e escolha as unidades de origem e de destino.',
      'Clique em converter.',
    ],
    faq: [
      {
        question: 'Quanto é 37 °C em Fahrenheit?',
        answer: '98,6 °F. A ferramenta também converte para Kelvin, usado em ciências: 0 °C são 273,15 K.',
      },
      {
        question: 'O galão é o americano ou o britânico?',
        answer: 'O americano, de 3,785411784 litros. O galão britânico (imperial), de cerca de 4,546 litros, não está disponível.',
      },
      {
        question: 'Por que uma temperatura negativa foi recusada?',
        answer:
          'Porque estava abaixo do zero absoluto (-273,15 °C, -459,67 °F ou 0 K), a menor temperatura possível. Temperaturas negativas acima disso, como -10 °C, funcionam normalmente.',
      },
      {
        question: 'Posso digitar com vírgula?',
        answer: 'Sim. "1,5" é um e meio, e um ponto separando grupos de três dígitos é de milhar: "1.000" é mil.',
      },
      LOCAL_UTILITY_FAQ,
    ],
    related: ['matematica-financas/regra-de-tres', 'produtividade/contagem-regressiva', 'utilitarios/conversor-moedas'],
  },
  'produtividade/conversor-armazenamento': {
    intro: [
      'Converta entre MB, GB, TB e bits, e entenda por que um HD de 1 TB aparece com 931 GB no computador.',
      'Mostra ao mesmo tempo a conta de 1.000 em 1.000, usada por fabricantes, e a de 1.024 em 1.024, usada pelo Windows.',
    ],
    steps: [
      'Digite o valor.',
      'Escolha a unidade.',
      'Veja todas as conversões na lista.',
    ],
    faq: [
      {
        question: 'Por que meu HD tem menos espaço do que na caixa?',
        answer: 'Não falta espaço. O fabricante conta 1 TB como um trilhão de bytes, e o Windows divide por 1.024 várias vezes, mas escreve a mesma sigla.',
      },
      {
        question: 'Uma internet de 500 mega baixa 500 MB por segundo?',
        answer: 'Não. O plano é em megabits. Dividindo por 8, são no máximo 62,5 megabytes por segundo.',
      },
      {
        question: 'O que é GiB?',
        answer: 'É a sigla da conta de 1.024 em 1.024. 1 GiB tem 1.073.741.824 bytes, e 1 GB tem um bilhão.',
      },
    ],
    related: ['produtividade/conversor-unidades', 'dev-tools/bases-numericas', 'matematica-financas/regra-de-tres'],
  },
};
