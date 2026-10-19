// Texto explicativo por ferramenta (ADR-075) — mostrado abaixo do
// formulário (`ToolAbout`) e também gerado como HTML estático no build
// (`scripts/prerender-seo.mjs`), pra página ter conteúdo indexável além do
// título/descrição. Só em português, igual às URLs/canonical (ADR-066).
//
// Todo fato aqui precisa bater com o comportamento real da ferramenta
// (limites de tamanho, formatos, opções) — conferir no backend/formulário
// antes de editar, não prometer o que a ferramenta não faz.

export type ToolSeoFaq = {
  question: string;
  answer: string;
};

export type ToolSeoContent = {
  intro: string[];
  steps: string[];
  faq: ToolSeoFaq[];
  /** Ids no formato `categoria/ferramenta`, viram links internos. */
  related: string[];
};

const PRIVACY_FAQ: ToolSeoFaq = {
  question: 'Meus arquivos ficam guardados no servidor?',
  answer:
    'Não. O arquivo enviado é apagado assim que o processamento termina, e o resultado fica disponível para download por no máximo 10 minutos antes de ser apagado automaticamente. Nada é associado a você.',
};

const PASSWORD_FAQ: ToolSeoFaq = {
  question: 'Meu PDF tem senha. Funciona?',
  answer:
    'PDFs protegidos por senha não podem ser abertos para edição. Remova a senha antes com a ferramenta Desbloquear PDF (é preciso saber a senha atual) e depois use o arquivo desbloqueado aqui.',
};

export const TOOL_SEO_CONTENT: Record<string, ToolSeoContent> = {
  'pdf/juntar': {
    intro: [
      'Junte vários arquivos PDF em um único documento direto no navegador, sem instalar nenhum programa e sem criar conta. Útil para reunir comprovantes, digitalizações separadas ou capítulos de um trabalho em um arquivo só.',
      'Você pode enviar de 2 a 10 PDFs de até 20 MB cada. As páginas de cada arquivo são mantidas exatamente como estão, sem perda de qualidade.',
    ],
    steps: [
      'Clique na área de envio e selecione os PDFs que deseja juntar (de 2 a 10 arquivos).',
      'Confira a lista de arquivos: eles são unidos na ordem em que aparecem.',
      'Clique em juntar e baixe o PDF final.',
    ],
    faq: [
      {
        question: 'Como controlo a ordem dos arquivos?',
        answer:
          'Os PDFs são unidos na ordem em que foram selecionados. Se a ordem importa, uma dica prática é numerar os nomes dos arquivos (01, 02, 03…) antes de selecionar.',
      },
      {
        question: 'Juntar PDFs diminui a qualidade?',
        answer: 'Não. As páginas são copiadas sem recompressão, então textos e imagens ficam idênticos aos originais.',
      },
      PASSWORD_FAQ,
      PRIVACY_FAQ,
    ],
    related: ['pdf/separar', 'pdf/paginas', 'pdf/comprimir'],
  },
  'pdf/paginas': {
    intro: [
      'Crie um novo PDF apenas com as páginas que você escolher. Serve para extrair um trecho de um documento grande, descartar páginas em branco ou reordenar as páginas.',
      'É possível reorganizar a ordem e até repetir páginas: o arquivo novo segue exatamente a sequência informada.',
    ],
    steps: [
      'Envie o PDF (até 20 MB).',
      'Digite as páginas desejadas, separadas por vírgula, usando hífen para intervalos. Exemplo: 1,3,5-7.',
      'Gere e baixe o novo PDF com só essas páginas.',
    ],
    faq: [
      {
        question: 'Posso mudar a ordem das páginas?',
        answer: 'Sim. Digite na ordem que quiser, por exemplo 5,1-4 coloca a página 5 no início. Repetir um número repete a página.',
      },
      {
        question: 'O PDF original é alterado?',
        answer: 'Não. Um arquivo novo é gerado para download; o seu original continua intacto no seu computador.',
      },
      PASSWORD_FAQ,
      PRIVACY_FAQ,
    ],
    related: ['pdf/separar', 'pdf/juntar', 'pdf/girar'],
  },
  'pdf/separar': {
    intro: [
      'Divida um PDF em vários arquivos menores de uma vez. Você define os grupos de páginas e cada grupo vira um PDF separado, todos entregues juntos em um arquivo .zip.',
      'Ideal para separar documentos que foram digitalizados juntos ou dividir um arquivo grande em partes que caibam em limites de envio por e-mail.',
    ],
    steps: [
      'Envie o PDF (até 20 MB).',
      'Informe os grupos separados por ponto e vírgula. Exemplo: 1-3;4-6;7 gera três arquivos.',
      'Baixe o .zip com as partes (parte-1.pdf, parte-2.pdf…).',
    ],
    faq: [
      {
        question: 'Quantas partes posso criar?',
        answer: 'Até 50 grupos por vez. Cada grupo pode ter páginas soltas e intervalos, como 1,3,5-8.',
      },
      {
        question: 'Qual a diferença para Selecionar páginas?',
        answer: 'Selecionar páginas gera um único PDF. Separar PDF gera vários arquivos de uma vez, um por grupo.',
      },
      PASSWORD_FAQ,
      PRIVACY_FAQ,
    ],
    related: ['pdf/paginas', 'pdf/juntar', 'pdf/comprimir'],
  },
  'pdf/imagem-para-pdf': {
    intro: [
      'Transforme uma foto ou imagem em PDF em poucos segundos. A imagem é colocada centralizada em uma página A4, mantendo a proporção original.',
      'Aceita imagens JPEG e PNG de até 10 MB. Imagens pequenas não são ampliadas, para não perder nitidez.',
    ],
    steps: [
      'Envie a imagem em JPEG ou PNG (até 10 MB).',
      'Clique em converter.',
      'Baixe o PDF de uma página com a imagem.',
    ],
    faq: [
      {
        question: 'Funciona com foto do celular?',
        answer:
          'Sim, desde que esteja em JPEG ou PNG. Fotos de iPhone em HEIC precisam ser convertidas antes com a ferramenta HEIC para imagem.',
      },
      {
        question: 'Posso juntar várias imagens em um PDF?',
        answer: 'Cada conversão gera um PDF de uma página. Para ter várias páginas, converta cada imagem e depois use Juntar PDFs.',
      },
      PRIVACY_FAQ,
    ],
    related: ['pdf/juntar', 'imagens/heic-para-imagem', 'pdf/pdf-para-imagem'],
  },
  'pdf/pdf-para-imagem': {
    intro: [
      'Converta uma página de um PDF em imagem PNG. Útil para compartilhar uma página em redes sociais, inserir em apresentações ou enviar por aplicativos que não abrem PDF.',
      'Você escolhe qual página converter, e a imagem é gerada com boa resolução para leitura.',
    ],
    steps: [
      'Envie o PDF (até 20 MB).',
      'Informe o número da página que deseja converter.',
      'Aguarde o processamento e baixe a imagem PNG.',
    ],
    faq: [
      {
        question: 'Consigo converter todas as páginas de uma vez?',
        answer: 'Hoje a conversão é feita uma página por vez. Para outra página, basta repetir com o número desejado.',
      },
      {
        question: 'Qual o formato da imagem gerada?',
        answer: 'PNG, que preserva textos e linhas sem os borrões típicos da compressão JPEG.',
      },
      PASSWORD_FAQ,
      PRIVACY_FAQ,
    ],
    related: ['pdf/imagem-para-pdf', 'pdf/paginas', 'imagens/ocr'],
  },
  'pdf/comprimir': {
    intro: [
      'Reduza o tamanho de um arquivo PDF para enviar por e-mail, WhatsApp ou anexar em sites com limite de upload. A compressão age principalmente nas imagens dentro do PDF, que são recomprimidas e redimensionadas.',
      'São três níveis: Menor tamanho, Equilibrado e Melhor qualidade. Ao final você vê o tamanho antes e depois e a porcentagem de redução.',
    ],
    steps: [
      'Envie o PDF (até 20 MB).',
      'Escolha o nível de compressão. Equilibrado funciona bem na maioria dos casos.',
      'Aguarde o processamento e baixe o PDF comprimido.',
    ],
    faq: [
      {
        question: 'Qual nível devo escolher?',
        answer:
          'Equilibrado mantém a leitura confortável e reduz bastante. Menor tamanho é para quando o limite de envio é apertado e imagens um pouco mais simples não são problema. Melhor qualidade é para documentos que serão impressos.',
      },
      {
        question: 'Por que meu PDF quase não diminuiu?',
        answer:
          'PDFs que têm só texto já são pequenos e têm pouco a comprimir. A maior redução acontece em arquivos com fotos ou páginas digitalizadas.',
      },
      PASSWORD_FAQ,
      PRIVACY_FAQ,
    ],
    related: ['pdf/juntar', 'pdf/separar', 'imagens/redimensionar-imagem'],
  },
  'pdf/marca-dagua': {
    intro: [
      'Adicione uma marca d\'água de texto em todas as páginas de um PDF, como "CONFIDENCIAL", "CÓPIA" ou o seu nome. Ajuda a identificar a origem do documento e desestimular o uso indevido.',
      'O texto é aplicado em diagonal no centro de cada página, em cinza semitransparente, para não atrapalhar a leitura do conteúdo.',
    ],
    steps: [
      'Envie o PDF (até 20 MB).',
      'Digite o texto da marca d\'água.',
      'Aplique e baixe o PDF marcado.',
    ],
    faq: [
      {
        question: 'A marca d\'água aparece em todas as páginas?',
        answer: 'Sim, o mesmo texto é aplicado em todas as páginas, com tamanho proporcional a cada uma.',
      },
      {
        question: 'Dá para usar uma imagem ou logo como marca d\'água?',
        answer: 'No momento, apenas texto.',
      },
      PASSWORD_FAQ,
      PRIVACY_FAQ,
    ],
    related: ['pdf/proteger', 'pdf/numeracao', 'pdf/comprimir'],
  },
  'pdf/numeracao': {
    intro: [
      'Numere as páginas de um PDF automaticamente. Ótimo para trabalhos acadêmicos, contratos e apostilas que precisam de páginas numeradas para referência.',
      'Os números são inseridos no rodapé, centralizados, em fonte discreta, começando em 1.',
    ],
    steps: [
      'Envie o PDF (até 20 MB).',
      'Clique em numerar.',
      'Baixe o PDF com as páginas numeradas.',
    ],
    faq: [
      {
        question: 'Onde o número aparece na página?',
        answer: 'No rodapé, centralizado horizontalmente, em tamanho pequeno e cor cinza.',
      },
      {
        question: 'Posso começar a numeração em outro número ou pular a capa?',
        answer:
          'A numeração sempre começa em 1 na primeira página. Se precisar deixar a capa sem número, numere só o miolo e depois junte com a capa usando Juntar PDFs.',
      },
      PASSWORD_FAQ,
      PRIVACY_FAQ,
    ],
    related: ['pdf/marca-dagua', 'pdf/juntar', 'pdf/paginas'],
  },
  'pdf/girar': {
    intro: [
      'Gire as páginas de um PDF que ficaram de lado ou de cabeça para baixo, comum em documentos digitalizados. A rotação é salva no arquivo, então ele já abre na posição certa em qualquer leitor.',
      'Opções disponíveis: 90° no sentido horário, 90° no sentido anti-horário e 180°.',
    ],
    steps: [
      'Envie o PDF (até 20 MB).',
      'Escolha o ângulo de rotação.',
      'Baixe o PDF com as páginas giradas.',
    ],
    faq: [
      {
        question: 'Consigo girar só uma página?',
        answer:
          'A rotação é aplicada a todas as páginas. Para girar só algumas, separe essas páginas com Separar PDF, gire-as e junte tudo de volta com Juntar PDFs.',
      },
      {
        question: 'Girar afeta a qualidade?',
        answer: 'Não. Só a orientação da página muda; o conteúdo não é recomprimido.',
      },
      PASSWORD_FAQ,
      PRIVACY_FAQ,
    ],
    related: ['pdf/separar', 'pdf/juntar', 'imagens/girar-espelhar-imagem'],
  },
  'pdf/proteger': {
    intro: [
      'Coloque uma senha em um PDF para que só quem souber a senha consiga abrir o arquivo. Indicado para enviar documentos pessoais, contratos e comprovantes com mais segurança.',
      'A senha escolhida passa a ser pedida por qualquer leitor de PDF ao abrir o arquivo.',
    ],
    steps: [
      'Envie o PDF (até 20 MB).',
      'Defina a senha.',
      'Baixe o PDF protegido e guarde a senha em local seguro.',
    ],
    faq: [
      {
        question: 'E se eu esquecer a senha?',
        answer: 'Não há como recuperá-la por aqui: a senha não é guardada. Mantenha uma cópia do arquivo original sem senha.',
      },
      {
        question: 'Como tiro a senha depois?',
        answer: 'Use a ferramenta Desbloquear PDF informando a senha atual.',
      },
      PRIVACY_FAQ,
    ],
    related: ['pdf/desbloquear', 'pdf/marca-dagua', 'pdf/comprimir'],
  },
  'pdf/desbloquear': {
    intro: [
      'Remova a senha de abertura de um PDF que você tem direito de acessar, para não precisar digitá-la toda vez ou para conseguir editar o arquivo em outras ferramentas.',
      'É necessário informar a senha atual. Esta ferramenta não quebra nem adivinha senhas.',
    ],
    steps: [
      'Envie o PDF protegido (até 20 MB).',
      'Digite a senha atual do arquivo.',
      'Baixe o PDF sem senha.',
    ],
    faq: [
      {
        question: 'Consigo desbloquear um PDF sem saber a senha?',
        answer: 'Não. A senha atual é obrigatória: a ferramenta só remove uma proteção que você já consegue abrir.',
      },
      {
        question: 'A senha que digito fica salva?',
        answer: 'Não. Ela é usada apenas para abrir o arquivo durante o processamento e não é armazenada.',
      },
      PRIVACY_FAQ,
    ],
    related: ['pdf/proteger', 'pdf/comprimir', 'pdf/juntar'],
  },
};

export function getToolSeoContent(categoryId: string, toolId: string): ToolSeoContent | undefined {
  return TOOL_SEO_CONTENT[`${categoryId}/${toolId}`];
}
