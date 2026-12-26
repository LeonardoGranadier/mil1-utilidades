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

// Ferramentas de imagem que rodam inteiras no navegador (`<canvas>`), sem
// upload — conferido em `utils/loadImageFile.ts` e nos formulários.
const LOCAL_IMAGE_FAQ: ToolSeoFaq = {
  question: 'Minha imagem é enviada para algum servidor?',
  answer:
    'Não. Todo o processamento acontece no seu próprio navegador: a imagem não sai do seu aparelho. Por isso também não há limite fixo de tamanho; o limite prático é a memória do aparelho.',
};

const IMAGE_METADATA_FAQ: ToolSeoFaq = {
  question: 'Os dados da foto (EXIF, localização) são mantidos?',
  answer:
    'Não. A imagem gerada contém só os pixels: metadados como modelo da câmera, data e localização GPS ficam de fora. Isso é bom para privacidade antes de publicar uma foto.',
};

// Transcrição/legenda: em produção o áudio vai para a API da OpenAI
// (ADR-021), o que a política de privacidade já declara — o texto precisa
// dizer o mesmo, não a resposta genérica do PRIVACY_FAQ.
const TRANSCRIPTION_PRIVACY_FAQ: ToolSeoFaq = {
  question: 'Meu áudio fica guardado?',
  answer:
    'Não por nós: o arquivo é apagado assim que o processamento termina. Para reconhecer a fala, o áudio é enviado ao serviço de transcrição da OpenAI, sujeito à política de privacidade dela, como explicado na nossa política de privacidade. Evite enviar gravações com informações sensíveis.',
};

// Utilitários que rodam inteiros no navegador (validadores e geradores) —
// conferido em cada formulário: nenhum chama `services/`.
const LOCAL_UTILITY_FAQ: ToolSeoFaq = {
  question: 'O que eu digito é enviado para algum servidor?',
  answer: 'Não. Esta ferramenta funciona inteira no seu navegador: nada do que você digita ou gera sai do seu aparelho.',
};

// Calculadoras de Matemática e Finanças: todos os campos passam por
// `parseNumberInput` (ADR-080), que entende o formato brasileiro.
const DECIMAL_INPUT_FAQ: ToolSeoFaq = {
  question: 'Posso digitar os valores com vírgula e ponto, do jeito brasileiro?',
  answer:
    'Sim. "1.234,56" e "1234.56" funcionam, e "49,90" é lido como quarenta e nove reais e noventa centavos. Um ponto separando grupos de três dígitos é de milhar: "1.000" é mil. Para casas decimais, prefira a vírgula.',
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
  'pdf/word-para-pdf': {
    intro: [
      'Converta um documento do Word em PDF sem precisar ter o Word instalado: currículo, trabalho, contrato ou relatório viram um PDF pronto para enviar ou imprimir. Aceita .docx, o .doc antigo e o .odt do LibreOffice, de até 20 MB.',
      'A conversão usa o LibreOffice e mantém títulos, tabelas, imagens, cabeçalho, rodapé e as quebras de página do documento.',
    ],
    steps: [
      'Envie o documento (.docx, .doc ou .odt, até 20 MB).',
      'Clique em converter e aguarde alguns segundos.',
      'Baixe o PDF, que fica com o mesmo nome do documento.',
    ],
    faq: [
      {
        question: 'O PDF fica igual ao documento no Word?',
        answer:
          'Na grande maioria dos casos, sim. As fontes mais comuns do Word (Calibri, Cambria, Arial, Times New Roman e Courier New) são trocadas por equivalentes com exatamente as mesmas medidas, então o texto ocupa o mesmo espaço e as páginas quebram no mesmo lugar. Fontes menos comuns ou instaladas só no seu computador são substituídas por uma parecida, e aí uma linha ou outra pode mudar de lugar.',
      },
      {
        question: 'Funciona com documento protegido por senha?',
        answer: 'Não. Remova a senha no Word (Arquivo > Informações > Proteger documento) e envie de novo.',
      },
      {
        question: 'Converte planilhas ou apresentações?',
        answer: 'Por aqui, não: esta ferramenta aceita só documentos de texto (.docx, .doc e .odt). Para planilhas, use o Excel → PDF; para apresentações, o PowerPoint → PDF.',
      },
      {
        question: 'Links e imagens externas do documento são carregados?',
        answer:
          'Não. Por segurança, o conversor não acessa a internet: imagens que estão dentro do documento aparecem normalmente, mas imagens apenas vinculadas a um endereço externo ficam de fora.',
      },
      PRIVACY_FAQ,
    ],
    related: ['pdf/excel-para-pdf', 'pdf/powerpoint-para-pdf', 'pdf/comprimir'],
  },
  'pdf/pdf-para-word': {
    intro: [
      'Transforme um PDF num documento do Word (.docx) para editar o texto, corrigir um trecho ou reaproveitar o conteúdo. Parágrafos, tabelas, imagens, fontes e cores são reconstruídos, inclusive em PDFs com duas colunas.',
      'PDF escaneado, em que as páginas são fotos, também funciona: o texto é reconhecido por OCR, em português e inglês. Nesse caso o Word sai só com o texto, sem tabelas, imagens nem formatação.',
    ],
    steps: ['Escolha o PDF (até 20 MB).', 'Clique em converter para Word e aguarde.', 'Baixe o .docx e confira o documento no Word, no LibreOffice ou no Google Docs.'],
    faq: [
      {
        question: 'O Word fica idêntico ao PDF?',
        answer:
          'Fica próximo, mas não idêntico: o PDF guarda posições na página, não a estrutura do documento, e o Word precisa ser reconstruído. Marcadores de lista podem sumir, um parágrafo pode sair dividido em linhas, e o cabeçalho e o rodapé de página entram como texto no meio do documento. Confira antes de usar.',
      },
      {
        question: 'Funciona com PDF escaneado?',
        answer:
          'Sim, até 20 páginas. O texto é lido das imagens por OCR e vem sem tabelas, imagens nem formatação. Confira nomes e números, porque o reconhecimento pode errar em letras pequenas ou digitalizações ruins.',
      },
      {
        question: 'Qual o tamanho máximo?',
        answer: 'PDF de até 20 MB e 50 páginas. Se for escaneado, até 20 páginas, porque o reconhecimento de texto é bem mais lento.',
      },
      {
        question: 'E se o PDF tiver senha?',
        answer: 'PDF com senha para abrir é recusado. Remova a senha com a ferramenta de desbloquear PDF e tente de novo.',
      },
      {
        question: 'O código do conversor é aberto?',
        answer:
          'Sim. O conversor usa a biblioteca PyMuPDF, de licença AGPL, e por isso o código dele é público, em github.com/LeonardoGranadier/mil1-pdf-para-word.',
      },
      PRIVACY_FAQ,
    ],
    related: ['pdf/word-para-pdf', 'pdf/desbloquear', 'imagens/ocr'],
  },
  'pdf/excel-para-pdf': {
    intro: [
      'Converta uma planilha do Excel em PDF sem precisar ter o Excel instalado: orçamento, controle de gastos, tabela de preços ou relatório viram um PDF pronto para enviar ou imprimir. Aceita .xlsx, o .xls antigo e o .ods do LibreOffice, de até 20 MB.',
      'A conversão usa o LibreOffice: fórmulas aparecem com o resultado calculado, gráficos entram no PDF e cada aba começa numa página nova. Abas ocultas ficam de fora.',
    ],
    steps: [
      'Envie a planilha (.xlsx, .xls ou .ods, até 20 MB).',
      'Se a planilha for larga, marque "Página deitada" para caberem mais colunas.',
      'Clique em converter e baixe o PDF, que fica com o mesmo nome da planilha.',
    ],
    faq: [
      {
        question: 'Minha planilha saiu cortada em várias páginas. Como resolver?',
        answer:
          'Planilha mais larga que a folha é dividida em páginas, como no "Salvar como PDF" do próprio Excel. Marcar "Página deitada" já faz caber mais colunas. Para caber tudo na largura de uma folha, configure a planilha antes de enviar: no Excel, em Layout da Página > Dimensionar para Ajustar, escolha Largura: 1 página. O conversor respeita essa configuração.',
      },
      {
        question: 'A área de impressão da planilha é respeitada?',
        answer: 'Sim. Se a planilha tem uma área de impressão definida, só ela vai para o PDF, do mesmo jeito que na impressão.',
      },
      {
        question: 'Abas ocultas aparecem no PDF?',
        answer: 'Não. Só as abas visíveis entram no PDF, cada uma começando numa página nova. Se quiser uma aba oculta no PDF, reexiba a aba antes de enviar.',
      },
      {
        question: 'Fórmulas que buscam dados na internet ou em outros arquivos são atualizadas?',
        answer:
          'Não. Por segurança, o conversor não acessa a internet nem outros arquivos: fórmulas comuns são calculadas normalmente, mas as que dependem de dados externos não são atualizadas.',
      },
      {
        question: 'Funciona com planilha protegida por senha?',
        answer: 'Não. Remova a senha no Excel (Arquivo > Informações > Proteger pasta de trabalho) e envie de novo.',
      },
      PRIVACY_FAQ,
    ],
    related: ['pdf/word-para-pdf', 'pdf/powerpoint-para-pdf', 'dev-tools/json-csv'],
  },
  'pdf/powerpoint-para-pdf': {
    intro: [
      'Converta uma apresentação do PowerPoint em PDF sem precisar ter o PowerPoint instalado: aula, trabalho da faculdade ou proposta comercial viram um PDF que abre igual em qualquer computador ou celular. Aceita .pptx, o .ppt antigo e o .odp do LibreOffice, de até 20 MB.',
      'Cada slide vira uma página, no mesmo formato da apresentação (16:9 ou 4:3), com textos, imagens e gráficos.',
    ],
    steps: [
      'Envie a apresentação (.pptx, .ppt ou .odp, até 20 MB).',
      'Clique em converter e aguarde alguns segundos.',
      'Baixe o PDF, que fica com o mesmo nome da apresentação.',
    ],
    faq: [
      {
        question: 'As anotações do orador vão para o PDF?',
        answer: 'Não. O PDF tem só os slides, um por página. As anotações ficam de fora.',
      },
      {
        question: 'Animações e vídeos funcionam no PDF?',
        answer: 'Não. PDF não tem animação nem vídeo: cada slide aparece parado, com todos os elementos à vista.',
      },
      {
        question: 'As fontes ficam iguais?',
        answer:
          'As mais comuns (Calibri, Cambria, Arial, Times New Roman e Courier New) são trocadas por equivalentes com as mesmas medidas, então o texto ocupa o mesmo espaço. Fontes menos comuns ou instaladas só no seu computador são substituídas por uma parecida.',
      },
      {
        question: 'Funciona com apresentação protegida por senha?',
        answer: 'Não. Remova a senha no PowerPoint (Arquivo > Informações > Proteger apresentação) e envie de novo.',
      },
      PRIVACY_FAQ,
    ],
    related: ['pdf/word-para-pdf', 'pdf/excel-para-pdf', 'pdf/comprimir'],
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
  'imagens/ocr': {
    intro: [
      'Extraia o texto de uma foto, print de tela ou documento digitalizado e copie para onde quiser, sem precisar digitar tudo de novo. Útil para aproveitar o texto de um comprovante, de uma página fotografada ou de uma imagem recebida no celular.',
      'O reconhecimento (OCR) é feito em português e inglês, inclusive com acentos. Aceita imagens JPEG, PNG ou WebP de até 10 MB.',
    ],
    steps: [
      'Envie a imagem com o texto (JPEG, PNG ou WebP, até 10 MB).',
      'Clique em extrair texto e aguarde alguns segundos.',
      'Copie o texto da caixa de resultado, compartilhe ou baixe como arquivo .txt.',
    ],
    faq: [
      {
        question: 'Funciona com texto escrito à mão?',
        answer:
          'O OCR é feito para texto impresso ou digitado. Letra de mão, principalmente cursiva, costuma não ser reconhecida ou sair com muitos erros.',
      },
      {
        question: 'Como consigo um resultado melhor?',
        answer:
          'Use uma imagem nítida, bem iluminada, com o texto na horizontal e ocupando boa parte da foto. Sombras, desfoque e texto inclinado são as principais causas de erros. Se a foto estiver de lado, gire antes com a ferramenta Girar/espelhar imagem.',
      },
      {
        question: 'Dá para extrair texto de um PDF digitalizado?',
        answer:
          'Sim, em duas etapas: converta as páginas do PDF em imagens com a ferramenta PDF para imagem e depois envie cada imagem aqui.',
      },
      PRIVACY_FAQ,
    ],
    related: ['pdf/pdf-para-imagem', 'imagens/girar-espelhar-imagem', 'imagens/cortar-imagem'],
  },
  'imagens/heic-para-imagem': {
    intro: [
      'Converta fotos HEIC, o formato padrão da câmera do iPhone, para JPEG ou PNG, que abrem em qualquer computador, site ou aplicativo. Resolve o problema de fotos do iPhone que não abrem no Windows ou que são recusadas em formulários de envio.',
      'Envie uma foto HEIC de até 10 MB e escolha o formato de saída: JPEG gera um arquivo menor, PNG preserva a imagem sem perda de qualidade.',
    ],
    steps: [
      'Envie a foto no formato HEIC (até 10 MB).',
      'Escolha converter para JPEG ou para PNG.',
      'Clique em converter, confira a prévia e baixe a imagem.',
    ],
    faq: [
      {
        question: 'JPEG ou PNG: qual escolher?',
        answer:
          'Para fotos, JPEG é a melhor escolha na maioria dos casos: o arquivo fica bem menor e a diferença de qualidade é imperceptível. Escolha PNG se precisar de uma cópia sem nenhuma perda, sabendo que o arquivo será bem maior.',
      },
      {
        question: 'Como fazer o iPhone tirar fotos já em JPEG?',
        answer:
          'No iPhone, vá em Ajustes > Câmera > Formatos e escolha "Mais compatível". As próximas fotos passam a ser salvas em JPEG; as que já foram tiradas continuam em HEIC.',
      },
      {
        question: 'Posso converter várias fotos de uma vez?',
        answer: 'Não, a conversão é feita uma foto por vez.',
      },
      PRIVACY_FAQ,
    ],
    related: ['imagens/converter-comprimir-imagem', 'imagens/redimensionar-imagem', 'pdf/imagem-para-pdf'],
  },
  'imagens/redimensionar-imagem': {
    intro: [
      'Mude a largura e a altura de uma imagem em pixels, direto no navegador. Útil para deixar uma foto no tamanho exigido por um site, diminuir uma imagem grande antes de enviar ou padronizar várias imagens.',
      'Ao escolher a imagem, o tamanho original aparece preenchido. Com "Manter proporção" marcado, alterar a largura ajusta a altura automaticamente (e vice-versa), sem distorcer a imagem.',
    ],
    steps: [
      'Escolha a imagem (JPEG, PNG ou WebP).',
      'Digite a nova largura ou altura em pixels. Desmarque "Manter proporção" se quiser definir as duas livremente.',
      'Clique em redimensionar, confira a prévia e baixe a imagem.',
    ],
    faq: [
      {
        question: 'O formato da imagem muda?',
        answer: 'Não. Uma imagem JPEG continua JPEG, PNG continua PNG e WebP continua WebP.',
      },
      {
        question: 'Posso aumentar uma imagem?',
        answer:
          'Pode, mas aumentar não cria detalhes que não existiam: a imagem ampliada tende a ficar borrada. Para melhor resultado, parta sempre da maior versão que você tiver.',
      },
      {
        question: 'Redimensionar diminui o tamanho do arquivo?',
        answer:
          'Reduzir as dimensões normalmente deixa o arquivo menor. Para diminuir ainda mais, use a ferramenta Converter/comprimir imagem e ajuste a qualidade.',
      },
      LOCAL_IMAGE_FAQ,
    ],
    related: ['imagens/converter-comprimir-imagem', 'imagens/cortar-imagem', 'imagens/girar-espelhar-imagem'],
  },
  'imagens/girar-espelhar-imagem': {
    intro: [
      'Gire uma imagem 90° para a direita, 90° para a esquerda ou 180°, e espelhe na horizontal ou na vertical. Resolve fotos que ficaram de lado ou de cabeça para baixo e ajuda a inverter selfies espelhadas.',
      'Rotação e espelhamento podem ser combinados numa única operação, e o formato original da imagem é mantido.',
    ],
    steps: [
      'Escolha a imagem (JPEG, PNG ou WebP).',
      'Selecione o ângulo de rotação e, se quiser, marque espelhar horizontalmente ou verticalmente.',
      'Clique em aplicar, confira a prévia e baixe a imagem.',
    ],
    faq: [
      {
        question: 'Como desfaço o efeito de espelho de uma selfie?',
        answer: 'Escolha "Sem rotação", marque "Espelhar horizontalmente" e aplique.',
      },
      {
        question: 'Girar faz a imagem perder qualidade?',
        answer:
          'PNG não perde nada. Em JPEG e WebP a imagem é salva de novo em alta qualidade, com diferença imperceptível na prática.',
      },
      IMAGE_METADATA_FAQ,
      LOCAL_IMAGE_FAQ,
    ],
    related: ['imagens/cortar-imagem', 'imagens/redimensionar-imagem', 'pdf/girar'],
  },
  'imagens/cortar-imagem': {
    intro: [
      'Recorte uma área retangular de uma imagem e descarte o resto, direto no navegador. Serve para tirar bordas, isolar um trecho de um print de tela ou enquadrar uma foto.',
      'O corte é definido em pixels: a posição X e Y do canto superior esquerdo da área, mais a largura e a altura. O tamanho original da imagem aparece ao escolher o arquivo, para servir de referência.',
    ],
    steps: [
      'Escolha a imagem (JPEG, PNG ou WebP). Os campos já vêm com a imagem inteira.',
      'Ajuste X e Y (onde o corte começa, a partir do canto superior esquerdo) e a largura e altura da área.',
      'Clique em cortar, confira a prévia e baixe a imagem.',
    ],
    faq: [
      {
        question: 'Como sei quais números usar?',
        answer:
          'Use o tamanho original mostrado como referência. Exemplo: numa imagem de 1000 × 800 px, para remover 100 px de cada lado, use X = 100, Y = 100, largura 800 e altura 600.',
      },
      {
        question: 'Apareceu um erro dizendo que a área está fora dos limites. O que fazer?',
        answer:
          'A área de corte precisa caber dentro da imagem: X + largura não pode passar da largura original, nem Y + altura da altura original. Diminua a largura/altura ou a posição.',
      },
      IMAGE_METADATA_FAQ,
      LOCAL_IMAGE_FAQ,
    ],
    related: ['imagens/redimensionar-imagem', 'imagens/girar-espelhar-imagem', 'imagens/remover-fundo'],
  },
  'imagens/marca-dagua-imagem': {
    intro: [
      'Adicione uma marca d’água de texto a uma imagem para identificar a autoria ou indicar o uso, como "RASCUNHO", "CÓPIA" ou o nome da sua loja. Útil antes de enviar documentos, divulgar fotos de produtos ou compartilhar um trabalho.',
      'O texto é aplicado em diagonal, centralizado, em branco semitransparente com contorno escuro, para aparecer tanto em fundos claros quanto escuros. O tamanho da letra acompanha o tamanho da imagem.',
    ],
    steps: [
      'Escolha a imagem (JPEG, PNG ou WebP).',
      'Digite o texto da marca d’água.',
      'Clique em aplicar, confira a prévia e baixe a imagem.',
    ],
    faq: [
      {
        question: 'Posso escolher a posição ou a cor?',
        answer:
          'Não. A marca d’água tem posição (diagonal, no centro) e estilo fixos, pensados para ser legível sem esconder a imagem.',
      },
      {
        question: 'Por que mandar a cópia de um documento com marca d’água?',
        answer:
          'Escrever a finalidade sobre a cópia (por exemplo, "Somente para cadastro na loja X") dificulta que a imagem do seu documento seja reaproveitada para outro fim.',
      },
      LOCAL_IMAGE_FAQ,
    ],
    related: ['pdf/marca-dagua', 'imagens/redimensionar-imagem', 'imagens/converter-comprimir-imagem'],
  },
  'imagens/paleta-de-cores': {
    intro: [
      'Descubra as cores predominantes de uma imagem, com o código hexadecimal de cada uma e quanto ela ocupa da imagem. Útil para montar uma identidade visual, combinar cores de um site com uma foto ou pegar a cor exata de um logotipo.',
      'A ferramenta mostra as 6 cores mais presentes. Clique em uma cor para copiar o código (por exemplo, #3060c0).',
    ],
    steps: [
      'Escolha a imagem (JPEG, PNG ou WebP).',
      'Clique em extrair cores.',
      'Clique na cor desejada para copiar o código hexadecimal.',
    ],
    faq: [
      {
        question: 'O código é exatamente a cor do pixel?',
        answer:
          'É uma aproximação: tons muito parecidos são agrupados numa cor só, senão pequenas variações de sombra virariam centenas de cores diferentes. Para combinar cores em um projeto, o resultado é mais útil que o valor de um pixel isolado.',
      },
      {
        question: 'Áreas transparentes contam?',
        answer: 'Não. Em PNG ou WebP com transparência, as partes transparentes são ignoradas e as porcentagens consideram só a parte visível.',
      },
      LOCAL_IMAGE_FAQ,
    ],
    related: ['imagens/remover-fundo', 'imagens/cortar-imagem', 'imagens/converter-comprimir-imagem'],
  },
  'imagens/remover-fundo': {
    intro: [
      'Remova o fundo de uma foto e baixe um PNG com fundo transparente, pronto para foto de perfil, montagens ou apresentações. Tudo é feito por inteligência artificial no seu próprio navegador.',
      'O modelo usado foi treinado para retratos: funciona melhor em fotos de pessoas e pode não recortar bem objetos, produtos ou animais. Na primeira vez, o navegador baixa o modelo (cerca de 7 MB) e guarda para os próximos usos.',
    ],
    steps: [
      'Escolha a foto (JPEG, PNG ou WebP), de preferência com a pessoa bem destacada do fundo.',
      'Clique em remover fundo. Na primeira vez, aguarde o download do modelo.',
      'Compare o original com o resultado e baixe o PNG sem fundo.',
    ],
    faq: [
      {
        question: 'Por que o resultado vem em PNG?',
        answer: 'Porque o JPEG não tem transparência. O PNG mantém o fundo transparente para você colocar a imagem sobre qualquer outra cor ou foto.',
      },
      {
        question: 'Por que a primeira vez demora mais?',
        answer:
          'O modelo de inteligência artificial é baixado para o seu navegador no primeiro uso. Depois disso ele fica guardado e as próximas imagens são processadas mais rápido.',
      },
      {
        question: 'O recorte de um objeto ficou ruim. Tem como melhorar?',
        answer:
          'Essa é uma limitação do modelo, feito para pessoas. Fotos com fundo simples e bom contraste entre a pessoa e o fundo dão os melhores resultados.',
      },
      {
        question: 'Minha foto é enviada para algum servidor?',
        answer: 'Não. Todo o processamento acontece no seu navegador: a foto não sai do seu aparelho.',
      },
    ],
    related: ['imagens/cortar-imagem', 'imagens/redimensionar-imagem', 'imagens/paleta-de-cores'],
  },
  'imagens/converter-comprimir-imagem': {
    intro: [
      'Converta imagens entre JPEG, PNG e WebP e reduza o tamanho do arquivo ajustando a qualidade, direto no navegador. Útil para caber no limite de envio de um site ou e-mail, deixar páginas mais leves ou trocar um formato que algum programa não aceita.',
      'Para JPEG e WebP, a qualidade vai de 10% a 100% (padrão 80%). Depois de converter, a ferramenta mostra quanto o arquivo ficou menor (ou maior) que o original.',
    ],
    steps: [
      'Escolha a imagem (JPEG, PNG ou WebP).',
      'Selecione o formato de saída e, para JPEG ou WebP, ajuste a qualidade.',
      'Clique em converter, veja a redução de tamanho e baixe a imagem.',
    ],
    faq: [
      {
        question: 'Qual qualidade usar?',
        answer:
          'Entre 70% e 85% costuma reduzir bastante o arquivo sem diferença visível em fotos. Abaixo disso, a perda começa a aparecer em bordas e degradês.',
      },
      {
        question: 'Qual formato deixa o arquivo menor?',
        answer:
          'Para fotos, WebP geralmente gera o menor arquivo, seguido de JPEG. PNG não tem perda de qualidade, mas costuma ficar bem maior em fotos: use para prints de tela, logotipos e imagens com transparência.',
      },
      {
        question: 'Converti um PNG transparente para JPEG e o fundo mudou. Por quê?',
        answer:
          'O JPEG não suporta transparência, então as áreas transparentes ficam pretas. Para manter a transparência, escolha PNG ou WebP.',
      },
      LOCAL_IMAGE_FAQ,
    ],
    related: ['imagens/redimensionar-imagem', 'imagens/heic-para-imagem', 'pdf/comprimir'],
  },
  'audio-video/extrair-audio': {
    intro: [
      'Extraia só o áudio de um vídeo e baixe em MP3, sem instalar programas. Útil para guardar a música ou a fala de um vídeo, ouvir uma aula ou palestra no celular ou aproveitar o som em outra edição.',
      'Aceita vídeos MP4 ou WebM de até 200 MB. O vídeo é descartado e só a faixa de áudio é convertida para MP3, formato que toca em qualquer aparelho.',
    ],
    steps: [
      'Envie o vídeo (MP4 ou WebM, até 200 MB).',
      'Clique para extrair e aguarde: vídeos maiores levam mais tempo.',
      'Ouça a prévia e baixe o arquivo MP3.',
    ],
    faq: [
      {
        question: 'Tenho o link do vídeo, não o arquivo. E agora?',
        answer:
          'Use a ferramenta Baixar vídeo por link e escolha "Só o áudio (MP3)": ela já entrega o MP3 direto, sem precisar baixar o vídeo antes.',
      },
      {
        question: 'Meu vídeo está em outro formato (MOV, AVI…). Funciona?',
        answer: 'No momento só MP4 e WebM são aceitos. Vídeos gravados em celulares Android e a maioria dos baixados da internet já vêm em MP4.',
      },
      PRIVACY_FAQ,
    ],
    related: ['audio-video/baixar-por-link', 'audio-video/converter-audio', 'audio-video/cortar-media'],
  },
  'audio-video/converter-video': {
    intro: [
      'Converta um vídeo entre MP4 e WebM e escolha entre menor tamanho, equilíbrio ou melhor qualidade. Útil para reduzir um vídeo grande antes de enviar ou para gerar o formato que um site ou programa exige.',
      'Aceita vídeos MP4 ou WebM de até 200 MB. A conversão recodifica o vídeo inteiro (não é uma cópia rápida), por isso vídeos maiores podem levar alguns minutos.',
    ],
    steps: [
      'Envie o vídeo (MP4 ou WebM, até 200 MB).',
      'Escolha o formato de saída (MP4 ou WebM) e a qualidade: menor tamanho, equilibrado ou melhor qualidade.',
      'Clique em converter, confira a prévia e baixe o vídeo.',
    ],
    faq: [
      {
        question: 'MP4 ou WebM: qual escolher?',
        answer:
          'MP4 é o mais compatível: abre em celulares, no Windows, no Mac e em praticamente qualquer site. WebM é um formato aberto usado na web; escolha só se o lugar onde vai usar pedir WebM.',
      },
      {
        question: 'Como diminuir o tamanho de um vídeo?',
        answer:
          'Converta para MP4 com "Menor tamanho". Em vídeos gravados no celular, que costumam ser salvos com qualidade bem alta, a redução tende a ser grande, com alguma perda de nitidez. "Equilibrado" é um meio-termo.',
      },
      PRIVACY_FAQ,
    ],
    related: ['audio-video/cortar-media', 'audio-video/remover-audio', 'audio-video/video-para-gif'],
  },
  'audio-video/converter-audio': {
    intro: [
      'Converta arquivos de áudio entre os formatos mais usados: envie MP3, WAV, OGG ou FLAC e baixe em MP3, WAV ou OGG. Útil quando um aparelho, programa ou site não aceita o formato que você tem.',
      'Aceita arquivos de até 50 MB, sem instalar nenhum programa.',
    ],
    steps: [
      'Envie o áudio (MP3, WAV, OGG ou FLAC, até 50 MB).',
      'Escolha o formato de saída: MP3, WAV ou OGG.',
      'Clique em converter, ouça a prévia e baixe o arquivo.',
    ],
    faq: [
      {
        question: 'Qual formato escolher?',
        answer:
          'MP3 toca em qualquer aparelho e gera arquivos pequenos. WAV não tem compressão: é o mais fiel, mas o arquivo fica muitas vezes maior. OGG também é comprimido e é bastante usado em jogos e na web.',
      },
      {
        question: 'Converter de MP3 para WAV melhora a qualidade?',
        answer:
          'Não. O WAV só guarda o som exatamente como recebeu: a qualidade perdida na compressão do MP3 não volta. O arquivo apenas fica maior.',
      },
      PRIVACY_FAQ,
    ],
    related: ['audio-video/normalizar-audio', 'audio-video/cortar-media', 'audio-video/extrair-audio'],
  },
  'audio-video/video-para-gif': {
    intro: [
      'Transforme um vídeo curto em GIF animado para usar em conversas, apresentações ou redes sociais. O GIF toca sozinho e em loop, sem precisar de player.',
      'Aceita vídeos MP4 ou WebM de até 200 MB. Para manter o arquivo num tamanho usável, o GIF é gerado com 10 quadros por segundo e largura máxima de 480 pixels, sem som (o formato GIF não tem áudio).',
    ],
    steps: [
      'Se o vídeo for longo, corte antes só o trecho desejado com a ferramenta Cortar áudio/vídeo.',
      'Envie o vídeo (MP4 ou WebM, até 200 MB).',
      'Clique em converter, veja a animação e baixe o GIF.',
    ],
    faq: [
      {
        question: 'Por que meu GIF ficou tão grande?',
        answer:
          'GIF é um formato antigo e pouco eficiente: cada quadro é guardado quase inteiro. Mesmo poucos segundos de vídeo podem virar um GIF de vários megabytes. Prefira trechos curtos, de até uns 10 segundos.',
      },
      {
        question: 'Posso escolher só um pedaço do vídeo?',
        answer: 'Nesta ferramenta o vídeo inteiro vira GIF. Corte o trecho antes com a ferramenta Cortar áudio/vídeo e envie o resultado aqui.',
      },
      PRIVACY_FAQ,
    ],
    related: ['audio-video/cortar-media', 'audio-video/extrair-frame', 'audio-video/converter-video'],
  },
  'audio-video/cortar-media': {
    intro: [
      'Corte um trecho de um áudio ou vídeo informando o início e o fim. Serve para tirar o começo e o fim de uma gravação, separar o pedaço importante de uma reunião ou preparar um toque de celular.',
      'Aceita MP3, WAV, OGG, FLAC, MP4 e WebM de até 200 MB. Os tempos podem ser digitados em segundos (90) ou no formato HH:MM:SS (00:01:30).',
    ],
    steps: [
      'Envie o arquivo de áudio ou vídeo (até 200 MB).',
      'Informe o início e o fim do trecho, em segundos ou HH:MM:SS.',
      'Clique em cortar, confira a prévia e baixe o trecho.',
    ],
    faq: [
      {
        question: 'Em que formato sai o arquivo cortado?',
        answer: 'Vídeos saem em MP4 e áudios em MP3, os formatos mais compatíveis, qualquer que seja o formato enviado.',
      },
      {
        question: 'Como descubro os tempos exatos?',
        answer:
          'Abra o arquivo no seu player e anote o tempo mostrado nos pontos onde o trecho começa e termina. Se precisar de mais precisão, use segundos com decimais (por exemplo, 12.5).',
      },
      PRIVACY_FAQ,
    ],
    related: ['audio-video/juntar-media', 'audio-video/video-para-gif', 'audio-video/velocidade-media'],
  },
  'audio-video/juntar-media': {
    intro: [
      'Junte de 2 a 10 áudios ou vídeos em um único arquivo, um depois do outro. Útil para unir partes de uma gravação, montar uma sequência de clipes ou juntar faixas de áudio.',
      'Os arquivos precisam ser todos do mesmo tipo: só áudios ou só vídeos. Cada arquivo pode ter até 200 MB.',
    ],
    steps: [
      'Selecione de 2 a 10 arquivos, todos áudios ou todos vídeos. Eles são unidos na ordem em que foram selecionados.',
      'Clique em juntar e aguarde o processamento.',
      'Confira o resultado e baixe: vídeos saem em MP4 e áudios em MP3.',
    ],
    faq: [
      {
        question: 'Posso juntar vídeos de tamanhos diferentes?',
        answer:
          'Pode. O resultado segue a resolução do primeiro vídeo da lista, e os outros são ajustados a ela sem distorcer: se a proporção for diferente (um vídeo em pé no meio de vídeos deitados, por exemplo), aparecem faixas pretas nas laterais.',
      },
      {
        question: 'E se um dos vídeos não tiver som?',
        answer: 'Funciona normalmente: o trecho sem som fica em silêncio no vídeo final.',
      },
      {
        question: 'Posso misturar um áudio com um vídeo?',
        answer: 'Não. Esta ferramenta coloca um arquivo depois do outro, então todos precisam ser do mesmo tipo.',
      },
      PRIVACY_FAQ,
    ],
    related: ['audio-video/cortar-media', 'audio-video/converter-video', 'audio-video/normalizar-audio'],
  },
  'audio-video/remover-audio': {
    intro: [
      'Tire o som de um vídeo e baixe a versão muda. Útil para remover ruído de fundo, conversas ou uma música antes de publicar um vídeo ou de colocar outra trilha por cima.',
      'Aceita vídeos MP4 ou WebM de até 200 MB. A imagem é mantida e o resultado sai em MP4, sem nenhuma faixa de áudio.',
    ],
    steps: [
      'Envie o vídeo (MP4 ou WebM, até 200 MB).',
      'Clique para remover o áudio.',
      'Confira a prévia e baixe o vídeo mudo.',
    ],
    faq: [
      {
        question: 'Quero o contrário: só o áudio do vídeo.',
        answer: 'Use a ferramenta Extrair áudio, que descarta a imagem e entrega o som em MP3.',
      },
      {
        question: 'Dá para abaixar o volume em vez de tirar?',
        answer:
          'Esta ferramenta remove o som por completo. Para deixar o volume de um áudio num nível padrão, veja a ferramenta Normalizar volume do áudio.',
      },
      PRIVACY_FAQ,
    ],
    related: ['audio-video/extrair-audio', 'audio-video/converter-video', 'audio-video/video-para-gif'],
  },
  'audio-video/velocidade-media': {
    intro: [
      'Acelere ou desacelere um áudio ou vídeo, de metade da velocidade (0.5) até o dobro (2.0). Útil para ouvir aulas e áudios longos mais rápido, criar um efeito de câmera lenta ou estudar um trecho com calma.',
      'No áudio, o tom da voz é preservado: acelerar não deixa a voz fina, nem desacelerar deixa grossa. Aceita MP3, WAV, OGG, FLAC, MP4 e WebM de até 200 MB.',
    ],
    steps: [
      'Envie o áudio ou vídeo (até 200 MB).',
      'Digite o fator de velocidade: menor que 1 desacelera, maior que 1 acelera (exemplo: 1.5 = uma vez e meia mais rápido).',
      'Clique para aplicar, confira a prévia e baixe: vídeos saem em MP4 e áudios em MP3.',
    ],
    faq: [
      {
        question: 'Posso deixar 3x ou 4x mais rápido?',
        answer: 'O limite é de 0.5 a 2.0 por vez. Para ir além, aplique de novo no arquivo já acelerado (2.0 duas vezes = 4x).',
      },
      {
        question: 'Funciona com vídeo sem som?',
        answer: 'Sim. Só a imagem é acelerada ou desacelerada, e o vídeo continua sem som.',
      },
      PRIVACY_FAQ,
    ],
    related: ['audio-video/cortar-media', 'audio-video/transcrever', 'audio-video/converter-video'],
  },
  'audio-video/extrair-frame': {
    intro: [
      'Salve um momento exato de um vídeo como imagem PNG, em resolução original. Útil para capturar uma cena, criar uma miniatura (thumbnail) ou guardar um quadro de um slide ou gráfico mostrado no vídeo.',
      'Aceita vídeos MP4 ou WebM de até 200 MB. Informe o momento em segundos (75) ou no formato HH:MM:SS (00:01:15).',
    ],
    steps: [
      'Envie o vídeo (MP4 ou WebM, até 200 MB).',
      'Digite o momento do vídeo que deseja capturar.',
      'Clique para extrair, confira a imagem e baixe o PNG.',
    ],
    faq: [
      {
        question: 'Fica melhor que um print de tela?',
        answer:
          'Sim. O quadro é tirado direto do arquivo, na resolução do vídeo, sem barras do player, cursor do mouse ou redução de tamanho da tela.',
      },
      {
        question: 'Posso extrair vários quadros de uma vez?',
        answer: 'Não, é um quadro por vez. Para uma sequência animada, use a ferramenta Vídeo para GIF.',
      },
      PRIVACY_FAQ,
    ],
    related: ['audio-video/video-para-gif', 'imagens/cortar-imagem', 'imagens/converter-comprimir-imagem'],
  },
  'audio-video/transcrever': {
    intro: [
      'Transforme a fala de um áudio em texto automaticamente. Útil para transcrever entrevistas, reuniões, aulas e gravações de voz, sem digitar tudo ouvindo.',
      'Aceita MP3, WAV, OGG ou FLAC de até 25 MB. O idioma é detectado sozinho; se quiser, informe o código (pt, en, es…) para ajudar o reconhecimento.',
    ],
    steps: [
      'Envie o áudio (MP3, WAV, OGG ou FLAC, até 25 MB).',
      'Opcionalmente, digite o idioma (por exemplo, pt). Deixe em branco para detectar automaticamente.',
      'Clique em transcrever, copie o texto ou baixe como .txt.',
    ],
    faq: [
      {
        question: 'Meu arquivo é de vídeo. Como transcrevo?',
        answer: 'Extraia antes o áudio em MP3 com a ferramenta Extrair áudio e envie o MP3 aqui.',
      },
      {
        question: 'Quantos minutos de áudio cabem em 25 MB?',
        answer:
          'Em MP3 de 128 kbps, qualidade comum de gravações, cerca de 25 minutos. Para áudios mais longos, divida em partes com a ferramenta Cortar áudio/vídeo. WAV ocupa muito mais espaço: converta para MP3 antes.',
      },
      {
        question: 'A transcrição é exata?',
        answer:
          'Em gravações claras ela costuma acertar a grande maioria das palavras, mas pode errar nomes próprios, termos técnicos e falas sobrepostas. Revise antes de usar em algo importante.',
      },
      TRANSCRIPTION_PRIVACY_FAQ,
    ],
    related: ['audio-video/gerar-legenda', 'audio-video/extrair-audio', 'audio-video/converter-audio'],
  },
  'audio-video/gerar-legenda': {
    intro: [
      'Gere automaticamente um arquivo de legenda .srt a partir de um áudio, com o texto dividido em trechos e sincronizado com o tempo da fala. Pronto para usar em editores de vídeo, players e plataformas que aceitam legenda SRT.',
      'Aceita MP3, WAV, OGG ou FLAC de até 25 MB. O idioma é detectado automaticamente, ou você pode informar o código (pt, en, es…).',
    ],
    steps: [
      'Se a fala estiver num vídeo, extraia antes o áudio com a ferramenta Extrair áudio.',
      'Envie o áudio (até 25 MB) e, se quiser, informe o idioma.',
      'Clique para gerar, confira o resultado e baixe o arquivo .srt.',
    ],
    faq: [
      {
        question: 'Como uso o arquivo .srt?',
        answer:
          'Coloque o .srt na mesma pasta do vídeo, com o mesmo nome (video.mp4 e video.srt), para players como o VLC carregarem sozinhos. Em editores de vídeo e plataformas de publicação, use a opção de importar ou enviar legenda.',
      },
      {
        question: 'Posso corrigir a legenda?',
        answer:
          'Sim. O SRT é um arquivo de texto simples: abra em qualquer editor de texto, corrija as palavras e salve, sem mexer nas linhas de tempo.',
      },
      TRANSCRIPTION_PRIVACY_FAQ,
    ],
    related: ['audio-video/transcrever', 'audio-video/extrair-audio', 'audio-video/cortar-media'],
  },
  'audio-video/normalizar-audio': {
    intro: [
      'Ajuste o volume de um áudio para um nível padrão, corrigindo gravações baixas demais ou altas demais. Útil para podcasts, aulas gravadas, áudios para vídeo ou para deixar várias faixas com volume parecido.',
      'Usa o padrão de loudness EBU R128, adotado por emissoras de TV e rádio, que considera o volume percebido pelo ouvido e não só o pico do som. Aceita MP3, WAV, OGG ou FLAC de até 50 MB, com resultado em MP3.',
    ],
    steps: [
      'Envie o áudio (MP3, WAV, OGG ou FLAC, até 50 MB).',
      'Clique para normalizar.',
      'Ouça a prévia e baixe o MP3 com o volume ajustado.',
    ],
    faq: [
      {
        question: 'Normalizar remove ruído de fundo?',
        answer: 'Não. A normalização só ajusta o volume geral: se a gravação tiver chiado, ele acompanha o ajuste.',
      },
      {
        question: 'Tenho várias faixas com volumes diferentes. O que faço?',
        answer:
          'Normalize cada uma aqui: como todas vão para o mesmo nível de referência, elas passam a soar com volume parecido. Depois, se quiser, junte com a ferramenta Juntar áudios/vídeos.',
      },
      PRIVACY_FAQ,
    ],
    related: ['audio-video/converter-audio', 'audio-video/juntar-media', 'audio-video/cortar-media'],
  },
  'audio-video/baixar-por-link': {
    intro: [
      'Baixe um vídeo ou só o áudio em MP3 a partir do link da página onde ele está, escolhendo a resolução. Cole o link, veja o título, a duração e as resoluções disponíveis, e baixe, sem instalar programas nem extensões.',
      'Funciona com links de páginas de vídeo e com links diretos de arquivo (.mp4, .webm), em vídeos de até 30 minutos, 500 MB e resolução de até 1080p. O vídeo vem no formato original e sempre com som.',
    ],
    steps: [
      'Copie o link da página do vídeo e cole no campo.',
      'Clique em ver opções e escolha entre vídeo (na resolução desejada) ou só o áudio em MP3.',
      'Clique em baixar, aguarde o progresso e salve o arquivo.',
    ],
    faq: [
      {
        question: 'Funciona com qualquer site?',
        answer:
          'Com muitos, mas não com todos. Se o site bloquear o download, exigir login ou usar proteção contra cópia, não tem como baixar: a ferramenta não contorna bloqueios. Nesse caso aparece uma mensagem de erro.',
      },
      {
        question: 'Posso baixar uma playlist inteira ou uma transmissão ao vivo?',
        answer: 'Não. É preciso colar o link de um vídeo só, e transmissões ao vivo não são aceitas.',
      },
      {
        question: 'Posso baixar qualquer vídeo que encontrar?',
        answer:
          'Baixe só o que você tem direito de usar, como vídeos seus, de domínio público ou com licença que permita. A responsabilidade pelo uso do conteúdo é de quem baixa.',
      },
      {
        question: 'O arquivo fica guardado?',
        answer: 'Não. O arquivo baixado fica disponível por 60 minutos para você salvar e depois é apagado automaticamente.',
      },
    ],
    related: ['audio-video/extrair-audio', 'audio-video/cortar-media', 'audio-video/converter-video'],
  },
  'utilitarios/validar-cpf-cnpj': {
    intro: [
      'Confira se um CPF ou CNPJ é válido pelos dígitos verificadores, os dois últimos números do documento. Útil para pegar erros de digitação em cadastros, formulários e planilhas antes de enviar.',
      'Digite com ou sem pontuação: a ferramenta reconhece sozinha se é CPF (11 dígitos) ou CNPJ (14 caracteres) e mostra o número formatado.',
    ],
    steps: [
      'Digite ou cole o CPF ou CNPJ, com ou sem pontos, traço e barra.',
      'Clique em validar.',
      'Veja se o número é válido ou inválido, já formatado.',
    ],
    faq: [
      {
        question: 'Válido quer dizer que o CPF existe?',
        answer:
          'Não. A validação confere a conta matemática dos dígitos verificadores, o que pega erros de digitação. Ela não consulta a Receita Federal, então não diz se o documento existe, a quem pertence ou se está regular.',
      },
      {
        question: 'Funciona com o novo CNPJ, que tem letras?',
        answer:
          'Sim. Desde julho de 2026, a Receita Federal pode emitir CNPJ com letras nos 12 primeiros caracteres, como 12.ABC.345/01DE-35. Os CNPJs só com números continuam valendo.',
      },
      {
        question: 'Como vejo os dados de uma empresa pelo CNPJ?',
        answer: 'Use a ferramenta Consulta de CNPJ, que mostra razão social, situação cadastral e endereço a partir dos dados públicos da Receita.',
      },
      LOCAL_UTILITY_FAQ,
    ],
    related: ['utilitarios/consultar-cnpj', 'utilitarios/gerador-pessoas', 'utilitarios/validar-email'],
  },
  'utilitarios/numero-por-extenso': {
    intro: [
      'Escreva um número ou um valor em reais por extenso, do jeito certo em português. Útil para preencher cheques, contratos, recibos, notas promissórias e documentos que pedem o valor escrito.',
      'Exemplos: 1.234,56 em reais vira "mil duzentos e trinta e quatro reais e cinquenta e seis centavos", e 2.500.000 vira "dois milhões e quinhentos mil".',
    ],
    steps: [
      'Escolha entre número comum ou valor em reais (R$).',
      'Digite o valor, por exemplo 1.234,56 ou 1234,56.',
      'Clique em converter e copie o texto por extenso.',
    ],
    faq: [
      {
        question: 'Posso digitar com ponto de milhar?',
        answer:
          'Sim. Valores como 1.000, 1.234,56 e 2.500.000 são lidos no formato brasileiro. A vírgula separa os centavos ou as casas decimais.',
      },
      {
        question: 'Como fica um número com casas decimais fora do modo reais?',
        answer: 'Ele é escrito com a parte inteira e a decimal. Por exemplo, 1,5 vira "um inteiro e cinco décimos".',
      },
      LOCAL_UTILITY_FAQ,
    ],
    related: ['utilitarios/validar-cpf-cnpj', 'utilitarios/conversor-moedas', 'utilitarios/numeros-aleatorios'],
  },
  'utilitarios/validar-email': {
    intro: [
      'Confira se um endereço de e-mail está escrito no formato certo, com usuário, @ e domínio. Útil para revisar um cadastro ou uma lista antes de enviar e evitar erros de digitação.',
      'A verificação é só do formato (a sintaxe do endereço). Ela não envia nenhuma mensagem e não confirma se a caixa postal existe.',
    ],
    steps: [
      'Digite ou cole o e-mail.',
      'Clique em validar.',
      'Veja se o formato é válido ou inválido.',
    ],
    faq: [
      {
        question: 'Um e-mail com formato válido com certeza existe?',
        answer:
          'Não. "nome@exemplo.com" tem formato válido mesmo que ninguém use esse endereço. A única forma de confirmar que um e-mail existe e é de alguém é enviar uma mensagem e receber uma resposta ou um clique de confirmação.',
      },
      {
        question: 'Quais erros a ferramenta pega?',
        answer: 'Erros de estrutura, como falta de @, mais de um @, espaços no meio ou domínio incompleto (nome@gmail, sem o .com).',
      },
      LOCAL_UTILITY_FAQ,
    ],
    related: ['utilitarios/validar-cpf-cnpj', 'utilitarios/gerador-pessoas', 'utilitarios/gerador-senha'],
  },
  'utilitarios/codigo-de-barras': {
    intro: [
      'Gere um código de barras a partir de um texto ou número e baixe em PNG, pronto para imprimir em etiquetas, controle de estoque ou identificação de itens.',
      'Formatos disponíveis: Code 128 (aceita qualquer texto, como PRODUTO-001), EAN-13, EAN-8 e UPC (só números, usados em produtos no varejo). O número aparece escrito embaixo das barras.',
    ],
    steps: [
      'Escolha o formato: Code 128 para texto livre, ou EAN-13, EAN-8 ou UPC para códigos numéricos de produto.',
      'Digite o texto ou número.',
      'Clique em gerar e baixe o PNG.',
    ],
    faq: [
      {
        question: 'Qual formato devo usar?',
        answer:
          'Para uso interno (estoque, patrimônio, etiquetas próprias), Code 128 é o mais flexível porque aceita letras e números. EAN-13 é o padrão dos produtos vendidos no Brasil.',
      },
      {
        question: 'Posso criar um EAN-13 para vender meu produto em lojas?',
        answer:
          'O desenho você gera aqui, mas o número precisa ser oficial: varejistas exigem códigos registrados na GS1 Brasil, a entidade que distribui os números EAN no país. Um número inventado pode coincidir com o de outro produto.',
      },
      {
        question: 'Apareceu um erro ao gerar. Por quê?',
        answer:
          'Os formatos numéricos têm regras próprias: só aceitam dígitos, na quantidade certa e com o dígito verificador correto. Confira o número ou use Code 128 para texto livre.',
      },
      LOCAL_UTILITY_FAQ,
    ],
    related: ['utilitarios/qr-code', 'utilitarios/numeros-aleatorios', 'utilitarios/gerador-senha'],
  },
  'utilitarios/qr-code': {
    intro: [
      'Gere um QR Code grátis a partir de um link ou de qualquer texto e baixe em PNG. Útil para cardápios, cartões de visita, cartazes, convites e para compartilhar um link sem precisar digitar.',
      'O QR Code gerado aqui é estático: o conteúdo fica gravado no próprio desenho. Por isso ele não expira, não depende do nosso site para funcionar e não rastreia quem escaneia.',
    ],
    steps: [
      'Digite ou cole o link ou o texto.',
      'Clique em gerar.',
      'Teste a leitura com a câmera do celular e baixe o PNG.',
    ],
    faq: [
      {
        question: 'O QR Code expira?',
        answer:
          'Não. O conteúdo está no próprio código, então ele funciona para sempre. Se for um link, ele só para de funcionar se a página de destino sair do ar.',
      },
      {
        question: 'Dá para mudar o link depois de imprimir?',
        answer:
          'Não, porque o link está gravado no desenho. Se precisar trocar o destino depois, uma alternativa é gerar o QR Code com um link curto que você controla e mudar para onde ele aponta.',
      },
      {
        question: 'Qual tamanho usar na impressão?',
        answer: 'Para leitura confortável com o celular, imprima com pelo menos 2 cm × 2 cm e mantenha a margem branca em volta do código.',
      },
      LOCAL_UTILITY_FAQ,
    ],
    related: ['utilitarios/leitor-qr-code', 'links/encurtar', 'utilitarios/codigo-de-barras'],
  },
  'utilitarios/leitor-qr-code': {
    intro: [
      'Leia um QR Code, um código de barras ou o código de um boleto pela câmera ou a partir de uma imagem: envie o arquivo, arraste para a área indicada ou cole um print com Ctrl+V. Útil no computador, quando o código chegou por WhatsApp, e-mail ou num print de tela e não dá para apontar o celular.',
      'O resultado aparece organizado: link com o nome do site em destaque, rede Wi-Fi com nome e senha separados, boleto convertido em linha digitável pronta para colar no app do banco, ou o texto completo (como um Pix copia e cola ou o número de um produto) com botão para copiar.',
    ],
    steps: [
      'Envie, arraste ou cole a imagem com o código, ou clique em ler com a câmera e aponte para ele.',
      'Confira o conteúdo lido.',
      'Copie o texto ou a linha digitável. Se for um link, confira o site antes de abrir.',
    ],
    faq: [
      {
        question: 'A imagem ou a câmera são enviadas para algum servidor?',
        answer:
          'Não. A leitura acontece inteira no seu navegador: nem a imagem nem o vídeo da câmera saem do seu aparelho. A câmera só liga quando você clica para usá-la e desliga assim que o código é lido.',
      },
      {
        question: 'Como pagar um boleto a partir do código de barras?',
        answer:
          'Leia o código de barras do boleto (ou um print dele) e copie a linha digitável: ela sai só com os números, do jeito que os apps de banco aceitam colar. Os dígitos verificadores são conferidos, então um código lido errado não vira uma linha digitável inválida. Antes de pagar, confira no app do banco o valor e o nome de quem vai receber.',
      },
      {
        question: 'Quais códigos de barras são lidos?',
        answer:
          'Os mais comuns: EAN-13 e EAN-8 (produtos), UPC, Code 128, Code 39, Code 93, ITF (boletos e caixas), Codabar e DataBar. O leitor mostra o número e o tipo do código. Ele não consulta o nome ou o preço do produto.',
      },
      {
        question: 'O link é aberto automaticamente?',
        answer:
          'Não. O leitor mostra o endereço completo e o nome do site antes, e você decide se abre. Golpes com QR Code costumam usar endereços parecidos com os de sites conhecidos, então vale conferir com calma. Endereços que não são páginas da web (como os que começam com "javascript:") nunca viram link, e código de barras nunca vira link.',
      },
      {
        question: 'Por que o código não foi encontrado?',
        answer:
          'Os motivos mais comuns são imagem desfocada, código cortado ou sem a margem clara em volta, e reflexo na tela. Tente um print mais nítido ou aproxime a câmera; código de barras deve ficar na horizontal e ocupar boa parte da tela. QR Codes com cores invertidas (claro sobre fundo escuro) também são lidos.',
      },
      {
        question: 'Lê vários códigos de uma vez?',
        answer: 'Não. O leitor lê um código por vez.',
      },
    ],
    related: ['utilitarios/qr-code', 'utilitarios/codigo-de-barras', 'imagens/ocr'],
  },
  'utilitarios/loterias': {
    intro: [
      'Veja o resultado das loterias da Caixa: Mega-Sena, Lotofácil, Quina, Lotomania, Timemania, Dupla Sena, Dia de Sorte e +Milionária. Aparecem as dezenas sorteadas, os ganhadores e o prêmio de cada faixa, e a data e o prêmio estimado do próximo concurso.',
      'Depois de abrir o resultado, digite as dezenas da sua aposta para ver quantas você acertou. Dá para consultar o último concurso ou um concurso antigo, pelo número.',
    ],
    steps: [
      'Escolha a loteria.',
      'Deixe o concurso vazio para ver o último, ou digite o número de um concurso antigo.',
      'Clique em ver resultado e, se quiser, digite suas dezenas e clique em conferir.',
    ],
    faq: [
      {
        question: 'De onde vêm os resultados?',
        answer:
          'Do serviço de loterias da própria Caixa, consultado na hora pelo seu navegador. Logo depois do sorteio, o resultado pode demorar um pouco para aparecer.',
      },
      {
        question: 'Minha aposta é enviada para algum lugar?',
        answer: 'Não. As dezenas que você digita são comparadas no seu próprio aparelho. A Caixa só recebe o pedido do resultado, com a loteria e o concurso.',
      },
      {
        question: 'Posso usar esta página para receber um prêmio?',
        answer:
          'Não. Ela serve só para consulta. Quem vale é o bilhete, conferido nos canais oficiais da Caixa ou numa lotérica.',
      },
      {
        question: 'Por que a Super Sete e a Federal não aparecem?',
        answer:
          'A Super Sete estava com erro no serviço da Caixa quando a ferramenta foi feita. A Federal sorteia bilhetes, e não dezenas, então a conferência seria diferente.',
      },
    ],
    related: ['utilitarios/numeros-aleatorios', 'utilitarios/sorteio-nomes', 'matematica-financas/correcao-inflacao'],
  },
  'utilitarios/senha-vazada': {
    intro: [
      'Descubra se uma senha já apareceu em vazamentos de dados conhecidos. Senhas vazadas entram em listas que invasores testam automaticamente em outros sites, então vale trocar qualquer uma que apareça aqui.',
      'A senha não é enviada a ninguém. O navegador calcula um código a partir dela (SHA-1) e envia só os 5 primeiros dos 40 caracteres ao Pwned Passwords, serviço do Have I Been Pwned. Ele devolve centenas de códigos com o mesmo começo, e a comparação final acontece no seu aparelho.',
    ],
    steps: ['Digite a senha.', 'Clique em verificar.', 'Se ela tiver vazado, troque-a em todos os sites onde você a usa.'],
    faq: [
      {
        question: 'É seguro digitar minha senha aqui?',
        answer:
          'A senha fica no seu navegador: não é enviada, guardada nem registrada. O único dado que sai são os 5 primeiros caracteres do código dela, que não bastam para descobrir a senha. Como regra geral, desconfie de qualquer site que peça a sua senha junto com o seu e-mail ou usuário; aqui, nenhum dos dois é pedido.',
      },
      {
        question: 'Se a senha não aparece, ela é segura?',
        answer:
          'Não necessariamente. Só quer dizer que ela não está nos vazamentos conhecidos. Uma senha curta ou com dados pessoais continua fácil de adivinhar.',
      },
      {
        question: 'Minha senha apareceu. Fui hackeado?',
        answer:
          'Não dá para saber só por isso: outra pessoa pode ter usado a mesma senha. Mesmo assim ela está nas listas que invasores testam, então pare de usá-la e ative a verificação em duas etapas onde for possível.',
      },
    ],
    related: ['utilitarios/gerador-senha', 'dev-tools/hash-generator', 'utilitarios/validar-email'],
  },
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
  'utilitarios/gerador-senha': {
    intro: [
      'Gere uma senha forte e aleatória com o tamanho e os tipos de caractere que você escolher: letras minúsculas, maiúsculas, números e símbolos. O padrão é uma senha de 16 caracteres com letras e números.',
      'A senha é sorteada com o gerador criptográfico do próprio navegador (crypto.getRandomValues), adequado para segurança, e sempre inclui pelo menos um caractere de cada tipo marcado.',
    ],
    steps: [
      'Escolha o comprimento, de 4 a 64 caracteres.',
      'Marque os tipos de caractere que a senha deve ter.',
      'Clique em gerar senha e copie o resultado.',
    ],
    faq: [
      {
        question: 'Qual tamanho de senha é seguro?',
        answer:
          'Para contas importantes, use pelo menos 12 caracteres; 16 ou mais é melhor. O comprimento pesa mais do que a variedade de símbolos: uma senha longa e aleatória é muito difícil de adivinhar.',
      },
      {
        question: 'Quais símbolos podem aparecer?',
        answer:
          'Os símbolos usados são ! @ # $ % ^ & * ( ) - _ = + [ ] { }. Aspas e barras ficam de fora de propósito, porque costumam causar problemas ao colar a senha em alguns sistemas.',
      },
      {
        question: 'A senha gerada fica salva em algum lugar?',
        answer:
          'Não. Ela é criada no seu navegador e não é enviada nem guardada por nós. Guarde-a num gerenciador de senhas, que também ajuda a usar uma senha diferente em cada site.',
      },
    ],
    related: ['utilitarios/numeros-aleatorios', 'utilitarios/qr-code', 'utilitarios/validar-email'],
  },
  'utilitarios/lorem-ipsum': {
    intro: [
      'Gere texto Lorem Ipsum, o texto de preenchimento em pseudolatim usado para simular conteúdo em layouts, sites, apresentações e protótipos antes de o texto final ficar pronto.',
      'Escolha quantas palavras, frases ou parágrafos quer (de 1 a 200). As frases têm tamanhos variados para o resultado parecer um texto de verdade.',
    ],
    steps: [
      'Digite a quantidade desejada.',
      'Escolha a unidade: palavras, frases ou parágrafos.',
      'Clique em gerar e copie ou baixe o texto em .txt.',
    ],
    faq: [
      {
        question: 'O que significa Lorem Ipsum?',
        answer:
          'É um trecho embaralhado de um texto em latim de Cícero, usado há séculos por gráficas e designers como texto de exemplo. As palavras não formam frases com sentido, e é justamente por isso que ele é útil: quem olha presta atenção no layout, não no conteúdo.',
      },
      {
        question: 'Posso usar Lorem Ipsum num site publicado?',
        answer:
          'Não é recomendado. Ele serve só para a fase de design; uma página publicada com texto de preenchimento parece inacabada e é vista pelos buscadores como conteúdo sem valor.',
      },
      LOCAL_UTILITY_FAQ,
    ],
    related: ['utilitarios/gerador-pessoas', 'utilitarios/paleta-de-cores-gerador', 'utilitarios/gradiente-css'],
  },
  'utilitarios/numeros-aleatorios': {
    intro: [
      'Sorteie números aleatórios num intervalo que você define, com ou sem repetição. Útil para sorteios, rifas, amigo secreto, escolher a ordem de apresentações ou gerar dados de teste.',
      'O mínimo e o máximo entram no sorteio, e todos os números do intervalo têm exatamente a mesma chance. É possível sortear de 1 a 1000 números de uma vez e usar até 10 casas decimais.',
    ],
    steps: [
      'Informe o número mínimo, o máximo e a quantidade de números a sortear.',
      'Marque "Não repetir números" se cada número só puder sair uma vez, e defina as casas decimais, se precisar.',
      'Clique em gerar e copie ou compartilhe o resultado.',
    ],
    faq: [
      {
        question: 'Como faço um sorteio de rifa?',
        answer:
          'Coloque o mínimo e o máximo como o primeiro e o último número da rifa, a quantidade como o número de prêmios e marque "Não repetir números". Para mais transparência, faça o sorteio ao vivo, compartilhando a tela.',
      },
      {
        question: 'O sorteio é justo?',
        answer:
          'Sim. Cada número do intervalo, inclusive o mínimo e o máximo, tem a mesma probabilidade de sair. O sorteio usa o gerador aleatório do navegador, adequado para sorteios e jogos; para gerar senhas, use o Gerador de senha, que usa aleatoriedade criptográfica.',
      },
      LOCAL_UTILITY_FAQ,
    ],
    related: ['utilitarios/gerador-senha', 'utilitarios/gerador-pessoas', 'utilitarios/lorem-ipsum'],
  },
  'utilitarios/paleta-de-cores-gerador': {
    intro: [
      'Gere uma paleta de cores harmônica a partir de uma cor base, usando os esquemas clássicos da roda de cores. Útil para escolher as cores de um site, uma marca, uma apresentação ou um convite.',
      'Esquemas disponíveis: complementar (2 cores opostas), análoga (5 cores vizinhas), tríade (3 cores equidistantes), monocromática (5 tons da mesma cor) e aleatória (5 cores sorteadas). Clique numa cor para copiar o código HEX.',
    ],
    steps: [
      'Escolha o esquema de cores.',
      'Ajuste a matiz base (de 0° a 360°) para definir a cor de partida.',
      'Clique em gerar paleta e clique nas cores para copiar os códigos.',
    ],
    faq: [
      {
        question: 'Qual esquema escolher?',
        answer:
          'Complementar dá alto contraste, bom para destacar botões e chamadas. Análoga é suave e harmoniosa. Tríade é vibrante e equilibrada. Monocromática é elegante e fácil de combinar, ótima para interfaces.',
      },
      {
        question: 'Quero as cores de uma foto, não de uma roda de cores.',
        answer: 'Use a ferramenta Paleta de cores da categoria Imagens: ela extrai as cores predominantes de uma imagem que você envia.',
      },
      LOCAL_UTILITY_FAQ,
    ],
    related: ['imagens/paleta-de-cores', 'utilitarios/gradiente-css', 'utilitarios/lorem-ipsum'],
  },
  'utilitarios/gradiente-css': {
    intro: [
      'Monte um gradiente de cores com prévia ao vivo e copie o código CSS pronto para usar no seu site. Útil para fundos, botões, banners e cabeçalhos.',
      'Escolha entre gradiente linear (com ângulo de 0° a 360°) ou radial (do centro para fora), com 2 a 6 cores.',
    ],
    steps: [
      'Escolha o tipo: linear ou radial. No linear, ajuste o ângulo.',
      'Defina as cores, adicionando ou removendo até ficar entre 2 e 6.',
      'Clique em gerar, confira a prévia e copie a linha de CSS.',
    ],
    faq: [
      {
        question: 'Como uso o código gerado?',
        answer:
          'Cole a linha copiada (background: linear-gradient(…);) dentro da regra CSS do elemento que deve receber o gradiente, como o body, uma div ou um botão.',
      },
      {
        question: 'Funciona em todos os navegadores?',
        answer: 'Sim. linear-gradient e radial-gradient são suportados por todos os navegadores atuais, sem prefixos.',
      },
      LOCAL_UTILITY_FAQ,
    ],
    related: ['utilitarios/paleta-de-cores-gerador', 'imagens/paleta-de-cores', 'utilitarios/lorem-ipsum'],
  },
  'utilitarios/consultar-ddd': {
    intro: [
      'Recebeu ligação de um número desconhecido? Digite o DDD ou o telefone e veja de qual estado e de quais cidades ele é.',
      'Também funciona ao contrário: busque uma cidade do Brasil e descubra o DDD dela.',
    ],
    steps: ['Digite o DDD ou o telefone com DDD, ou busque uma cidade.', 'Veja o estado e todas as cidades que usam aquele código.'],
    faq: [
      {
        question: 'A ferramenta mostra quem é o dono do número?',
        answer: 'Não. Ela mostra só a região do DDD. O telefone que você digita não sai do seu navegador.',
      },
      {
        question: 'Quem ligou está mesmo naquela cidade?',
        answer: 'Não dá para saber. O DDD é o de onde a linha foi registrada, e um celular funciona no país todo. Golpistas também conseguem falsificar o número que aparece.',
      },
      {
        question: 'Por que um DDD tem cidades de dois estados?',
        answer: 'As áreas nem sempre seguem as divisas. O 61, por exemplo, atende o Distrito Federal e cidades vizinhas de Goiás.',
      },
    ],
    related: ['utilitarios/consultar-cep', 'geografia/raio-x-municipio', 'geografia/mapa-do-brasil'],
  },
  'utilitarios/popularidade-nomes': {
    intro: [
      'Descubra quantas pessoas têm o seu nome no Brasil ou no seu estado, em que posição ele está entre os mais comuns e em que década nasceu mais gente com ele.',
      'Os números são do Censo 2022, do IBGE. Serve para matar a curiosidade ou ajudar a escolher o nome de um bebê.',
    ],
    steps: ['Digite só o primeiro nome, com ou sem acento.', 'Escolha o Brasil todo ou um estado.', 'Clique em consultar.'],
    faq: [
      {
        question: 'Por que meu nome não aparece?',
        answer: 'O IBGE não divulga nomes muito raros, para proteger a identidade das pessoas. Confira também a grafia: Luis e Luiz são contados separados.',
      },
      {
        question: 'Funciona com nome composto?',
        answer: 'Não. O IBGE conta só o primeiro nome: uma Ana Clara entra na conta de Ana.',
      },
      {
        question: 'Por que há menos gente nas décadas antigas?',
        answer: 'A conta é de quem estava vivo em 2022, pela década de nascimento, e não de todos os que já tiveram o nome. A década de 2020 vai só até a data do Censo.',
      },
    ],
    related: ['utilitarios/neste-dia', 'utilitarios/gerador-pessoas', 'geografia/raio-x-municipio'],
  },
  'utilitarios/dicionario-ingles': {
    intro: [
      'Consulte uma palavra ou expressão em inglês e veja os significados, exemplos de uso, sinônimos e a escrita da pronúncia.',
      'As definições são em inglês, como em um dicionário para quem já estuda o idioma. O botão de ouvir usa a voz do seu aparelho.',
    ],
    steps: ['Digite a palavra ou expressão em inglês.', 'Clique em consultar.', 'Leia os significados e toque em ouvir para a pronúncia.'],
    faq: [
      {
        question: 'Ele traduz para o português?',
        answer: 'Não. Ele explica a palavra em inglês. O nome das classes, como verbo e substantivo, aparece em português.',
      },
      {
        question: 'Por que uma palavra não foi encontrada?',
        answer: 'Confira a escrita e use a forma básica: go em vez de went. Nomes próprios e gírias novas podem não estar na base.',
      },
      {
        question: 'De onde vêm as definições?',
        answer: 'Do Wikcionário em inglês, escrito por voluntários, pelo serviço gratuito dictionaryapi.dev.',
      },
    ],
    related: ['utilitarios/neste-dia', 'utilitarios/contador-caracteres', 'geografia/paises'],
  },
  'utilitarios/neste-dia': {
    intro: [
      'Veja o que aconteceu, quem nasceu, quem morreu e o que se comemora em qualquer dia do ano: hoje, no seu aniversário ou em uma data importante para você.',
    ],
    steps: ['Escolha o dia e o mês. A tela abre no dia de hoje.', 'Escolha entre acontecimentos, nascimentos, mortes e datas comemorativas.', 'Toque em um item para ler mais na Wikipédia.'],
    faq: [
      {
        question: 'De onde vêm as informações?',
        answer: 'Da Wikipédia, escrita por voluntários. Pode haver erros e faltas, então confira em outra fonte antes de usar em um trabalho.',
      },
      {
        question: 'Por que a lista muda com o idioma do site?',
        answer: 'Em português, ela vem da Wikipédia em português; em inglês, da Wikipédia em inglês. São listas diferentes, feitas por pessoas diferentes.',
      },
    ],
    related: ['utilitarios/popularidade-nomes', 'utilitarios/feriados', 'produtividade/calculadora-idade'],
  },
  'utilitarios/codigos-bancos': {
    intro: [
      'Encontre o código de um banco pelo nome, ou descubra de qual banco é um número. Útil para fazer uma TED, cadastrar uma conta ou conferir um boleto.',
    ],
    steps: ['Digite o nome ou o número do banco.', 'Veja o código de 3 números, o ISPB e o nome oficial.'],
    faq: [
      {
        question: 'O que é o ISPB?',
        answer: 'É o número de 8 dígitos que identifica a instituição no Banco Central. Ele aparece no Pix e em alguns formulários no lugar do código de 3 números.',
      },
      {
        question: 'Como sei de qual banco é um boleto?',
        answer: 'Pelos 3 primeiros números da linha digitável: são o código do banco que emitiu. Isso vale para boletos comuns, não para contas de luz, água e telefone, que começam com 8. Se o banco não combinar com quem está cobrando, desconfie.',
      },
      {
        question: 'Por que o nome do banco aparece diferente?',
        answer: 'A lista usa o nome registrado no Banco Central. O Nubank, por exemplo, aparece como Nu Pagamentos.',
      },
    ],
    related: ['utilitarios/consultar-cnpj', 'matematica-financas/poupanca-ou-cdb', 'utilitarios/consultar-cep'],
  },
  'utilitarios/historico-cambio': {
    intro: [
      'Veja em um gráfico como o dólar, o euro, a libra e outras moedas variaram em relação ao real, de 1 mês até 10 anos.',
      'A ferramenta mostra também a variação no período, a maior e a menor cotação e em que dia cada uma aconteceu.',
    ],
    steps: ['Escolha a moeda.', 'Escolha o período.', 'Passe o dedo ou o mouse no gráfico para ver o valor de cada dia.'],
    faq: [
      {
        question: 'De onde vêm as cotações?',
        answer: 'Das taxas de referência do Banco Central Europeu, publicadas uma vez por dia útil e servidas pela Frankfurter. Podem diferir um pouco do dólar oficial do Banco Central do Brasil.',
      },
      {
        question: 'É o preço que vou pagar para comprar dólar?',
        answer: 'Não. Casas de câmbio, bancos e cartões cobram uma margem e o IOF, então o valor final é maior.',
      },
      {
        question: 'Dá para prever a cotação com o gráfico?',
        answer: 'Não. Ele mostra só o que já aconteceu, e o câmbio pode mudar de direção a qualquer momento.',
      },
    ],
    related: ['utilitarios/conversor-moedas', 'matematica-financas/taxas-do-dia', 'matematica-financas/correcao-inflacao'],
  },
  'utilitarios/consulta-nutricional': {
    intro: [
      'Descubra as calorias, os açúcares, as gorduras, o sódio e outros dados de um alimento embalado pelo código de barras.',
      'Você pode digitar os números ou tirar uma foto do código. A foto é lida no seu aparelho e não é enviada.',
    ],
    steps: ['Digite o código de barras ou envie uma foto dele.', 'Veja a tabela nutricional por 100 g ou 100 ml.', 'Confira a embalagem antes de decidir algo sobre a sua saúde.'],
    faq: [
      {
        question: 'De onde vêm os dados?',
        answer: 'Do Open Food Facts, uma base aberta preenchida por voluntários no mundo todo. Pode haver erro, dado antigo ou produto faltando.',
      },
      {
        question: 'Posso confiar na lista de alergênicos?',
        answer: 'Não para se proteger de uma alergia. A lista pode estar incompleta, e a receita do produto pode ter mudado. Leia sempre a embalagem.',
      },
      {
        question: 'O que é o grupo NOVA?',
        answer: 'Uma classificação criada na USP pelo grau de processamento: 1 para alimentos in natura, 2 para ingredientes culinários, 3 para processados e 4 para ultraprocessados.',
      },
    ],
    related: ['utilitarios/leitor-qr-code', 'geografia/qualidade-do-ar', 'produtividade/conversor-unidades'],
  },
  'utilitarios/deputados-federais': {
    intro: [
      'Consulte os deputados federais em exercício: partido, estado, gastos da cota parlamentar por tipo e como cada um votou nas últimas votações nominais do Plenário.',
      'Os dados vêm da Câmara dos Deputados. A lista é alfabética, sem ranking, nota ou opinião.',
    ],
    steps: ['Escreva o nome ou o partido, ou escolha um estado.', 'Toque na pessoa.', 'Escolha o ano dos gastos e veja as últimas votações.'],
    faq: [
      {
        question: 'O que é a cota parlamentar?',
        answer: 'É a verba que paga despesas do mandato, como passagens, combustível e escritório de apoio. Ela não inclui o salário nem a equipe de gabinete, e o limite mensal varia por estado.',
      },
      {
        question: 'Por que aparece "Sem voto registrado"?',
        answer: 'A pessoa pode estar de licença, em missão oficial, fora do cargo naquele dia ou simplesmente não ter votado. A ferramenta não tenta adivinhar o motivo.',
      },
      {
        question: 'Votar "Sim" é ser a favor do projeto?',
        answer: 'Nem sempre. Muitas votações são sobre uma parte do texto ou um pedido. Leia o que estava em votação em cada item.',
      },
    ],
    related: ['utilitarios/senadores', 'geografia/raio-x-municipio', 'matematica-financas/correcao-inflacao'],
  },
  'utilitarios/senadores': {
    intro: [
      'Consulte os senadores em exercício: partido, estado, gastos por tipo e como cada um votou nas últimas votações do Plenário.',
      'Os dados vêm do Senado Federal. A lista é alfabética, sem ranking, nota ou opinião.',
    ],
    steps: ['Escreva o nome ou o partido, ou escolha um estado.', 'Toque na pessoa.', 'Escolha o ano dos gastos e veja as últimas votações.'],
    faq: [
      {
        question: 'Posso comparar com os gastos dos deputados?',
        answer: 'Não diretamente. Cada casa tem regras e limites próprios, e o Senado mostra também gastos fora da cota, como viagens oficiais.',
      },
      {
        question: 'Por que aparece "Sem voto registrado"?',
        answer: 'A pessoa pode estar de licença, em missão oficial, fora do cargo naquele dia ou simplesmente não ter votado. A ferramenta não tenta adivinhar o motivo.',
      },
      {
        question: 'Votar "Sim" é ser a favor do projeto?',
        answer: 'Nem sempre. Muitas votações são sobre uma parte do texto ou um pedido. Leia o que estava em votação em cada item.',
      },
    ],
    related: ['utilitarios/deputados-federais', 'geografia/raio-x-municipio', 'matematica-financas/correcao-inflacao'],
  },
  'utilitarios/consultar-cep': {
    intro: [
      'Descubra o endereço de um CEP: rua, bairro, cidade e estado. Útil para conferir um endereço antes de enviar uma encomenda ou preencher um cadastro.',
      'Os dados vêm da BrasilAPI, que reúne bases públicas de CEP. A consulta é gratuita e não precisa de cadastro.',
    ],
    steps: [
      'Digite o CEP, com ou sem traço (8 dígitos).',
      'Clique para consultar.',
      'Veja a rua, o bairro, a cidade e o estado.',
    ],
    faq: [
      {
        question: 'Por que meu CEP não mostra a rua?',
        answer:
          'Muitas cidades pequenas têm um CEP único para o município inteiro. Nesse caso existe apenas cidade e estado, sem rua ou bairro associados.',
      },
      {
        question: 'O CEP não foi encontrado. E agora?',
        answer:
          'Confira os 8 dígitos. CEPs criados há pouco tempo podem demorar a aparecer nas bases públicas. Se a dúvida for sobre a entrega, confirme também com os Correios.',
      },
    ],
    related: ['utilitarios/consultar-cnpj', 'utilitarios/gerador-pessoas', 'utilitarios/localizador-ip'],
  },
  'utilitarios/consultar-cnpj': {
    intro: [
      'Consulte os dados públicos de uma empresa pelo CNPJ: razão social, nome fantasia, situação cadastral, endereço, telefone e atividade principal (CNAE). Útil para conferir um fornecedor, um cliente ou uma loja antes de fechar negócio.',
      'Os dados são os da Receita Federal, consultados pela BrasilAPI, de graça e sem cadastro.',
    ],
    steps: [
      'Digite o CNPJ, com ou sem pontuação (14 dígitos).',
      'Clique para consultar.',
      'Confira a razão social, a situação cadastral e os demais dados.',
    ],
    faq: [
      {
        question: 'O que significa a situação cadastral?',
        answer:
          '"Ativa" quer dizer que a empresa está regular no cadastro da Receita. "Baixada", "inapta" ou "suspensa" indicam que ela foi encerrada ou está com pendências, um sinal de alerta antes de fazer negócio.',
      },
      {
        question: 'Os dados estão sempre atualizados?',
        answer:
          'Eles seguem a base pública da Receita Federal, que pode levar alguns dias para refletir mudanças recentes, como troca de endereço ou de nome.',
      },
      {
        question: 'Quero só saber se o número está certo.',
        answer: 'Use o Validador de CPF e CNPJ, que confere os dígitos verificadores na hora, sem consulta externa.',
      },
    ],
    related: ['utilitarios/validar-cpf-cnpj', 'utilitarios/consultar-cep', 'utilitarios/feriados'],
  },
  'utilitarios/feriados': {
    intro: [
      'Veja a lista de feriados nacionais de um ano, com as datas, para planejar férias, folgas, viagens e prazos.',
      'A lista vem da BrasilAPI e inclui também Carnaval e Corpus Christi, datas em que a maior parte do país para.',
    ],
    steps: [
      'Digite o ano (com 4 dígitos, por exemplo 2027).',
      'Clique para consultar.',
      'Veja os feriados do ano em ordem de data.',
    ],
    faq: [
      {
        question: 'Carnaval é feriado nacional?',
        answer:
          'Pela lei federal, Carnaval e Corpus Christi são pontos facultativos, não feriados. Eles aparecem na lista porque muitos estados, cidades e empresas folgam nessas datas, mas a folga depende da lei local e da empresa.',
      },
      {
        question: 'Os feriados do meu estado ou da minha cidade aparecem?',
        answer:
          'Não. A lista traz só os nacionais. Feriados estaduais e municipais variam conforme cada lei local; consulte a prefeitura ou o governo do estado.',
      },
    ],
    related: ['utilitarios/consultar-cep', 'utilitarios/conversor-moedas', 'utilitarios/consultar-cnpj'],
  },
  'utilitarios/tabela-fipe': {
    intro: [
      'Consulte o preço médio de carros, motos e caminhões pela Tabela FIPE, a referência usada na compra e venda de veículos usados, em seguros e em financiamentos.',
      'Escolha o tipo de veículo, a marca, o modelo e o ano-modelo para ver o valor médio, o combustível e o mês de referência da tabela. Os dados vêm da BrasilAPI.',
    ],
    steps: [
      'Escolha o tipo de veículo: carro, moto ou caminhão.',
      'Selecione a marca, depois o modelo e o ano-modelo.',
      'Veja o preço médio e o mês de referência.',
    ],
    faq: [
      {
        question: 'O preço da FIPE é o valor que vou pagar ou receber?',
        answer:
          'É uma média de preços anunciados no país, não um preço fixo. O valor real de cada veículo varia com a quilometragem, o estado de conservação, os opcionais e a região.',
      },
      {
        question: 'De quanto em quanto tempo a tabela muda?',
        answer: 'A FIPE publica uma tabela nova todo mês. O resultado mostra o mês de referência dos valores.',
      },
    ],
    related: ['utilitarios/conversor-moedas', 'utilitarios/consultar-cnpj', 'utilitarios/numero-por-extenso'],
  },
  'utilitarios/conversor-moedas': {
    intro: [
      'Converta valores entre 30 moedas, como real, dólar, euro, libra, peso mexicano e iene, com a cotação de referência mais recente.',
      'As cotações são as taxas de referência do Banco Central Europeu, obtidas pelo serviço Frankfurter e atualizadas uma vez por dia útil.',
    ],
    steps: [
      'Digite o valor.',
      'Escolha a moeda de origem e a de destino.',
      'Veja o valor convertido e quanto vale 1 unidade da moeda de origem.',
    ],
    faq: [
      {
        question: 'Por que o valor é diferente do que o banco ou a casa de câmbio cobra?',
        answer:
          'A taxa mostrada é de referência, a cotação comercial entre bancos. Na compra de moeda em espécie, no cartão de crédito ou em remessas, entram o spread da instituição e impostos como o IOF, o que deixa o valor final maior.',
      },
      {
        question: 'A cotação é em tempo real?',
        answer:
          'Não. Ela é atualizada uma vez por dia útil, por volta do meio-dia no horário de Brasília. Fins de semana e feriados usam a última cotação disponível.',
      },
      {
        question: 'Por que não encontro o peso argentino?',
        answer: 'Só estão disponíveis as moedas cotadas pelo Banco Central Europeu, que não incluem o peso argentino.',
      },
    ],
    related: ['utilitarios/numero-por-extenso', 'utilitarios/tabela-fipe', 'utilitarios/feriados'],
  },
  'utilitarios/localizador-ip': {
    intro: [
      'Veja a localização aproximada de um endereço IP (IPv4 ou IPv6): país, região, cidade, provedor de internet e fuso horário. Útil para entender de onde vem um acesso ou checar um IP que apareceu num log.',
      'Os dados vêm do serviço ipwho.is, a partir de bases públicas de blocos de rede.',
    ],
    steps: [
      'Digite o endereço IP, por exemplo 8.8.8.8.',
      'Clique para consultar.',
      'Veja o país, a cidade, o provedor e o fuso horário.',
    ],
    faq: [
      {
        question: 'A localização é exata?',
        answer:
          'Não. A localização vem do bloco de rede ao qual o IP pertence, normalmente a cidade do provedor ou de um servidor dele. Ela não mostra o endereço de uma casa ou a posição de um aparelho.',
      },
      {
        question: 'Por que aparece outra cidade ou outro país?',
        answer:
          'É comum quando a pessoa usa VPN, proxy, internet móvel ou um provedor que concentra os acessos em outra cidade. Nesses casos aparece a localização do servidor, não a da pessoa.',
      },
    ],
    related: ['utilitarios/consultar-cep', 'utilitarios/feriados', 'utilitarios/conversor-moedas'],
  },
  'utilitarios/gerador-pessoas': {
    intro: [
      'Gere dados fictícios completos de uma pessoa (nome, CPF, e-mail, telefone, data de nascimento e endereço) para testar sistemas, preencher formulários de exemplo ou montar demonstrações.',
      'O CPF tem dígitos verificadores válidos, então passa em validadores, mas é sorteado e não pertence a ninguém. Todo o resto também é inventado.',
    ],
    steps: [
      'Clique para gerar uma pessoa.',
      'Copie os campos de que precisar.',
      'Gere de novo para obter outra pessoa.',
    ],
    faq: [
      {
        question: 'Posso usar esses dados num cadastro de verdade?',
        answer:
          'Não. Os dados servem só para testes e exemplos. Usar dados falsos para se passar por outra pessoa ou para enganar um serviço pode ser crime.',
      },
      {
        question: 'O CEP e o telefone existem?',
        answer:
          'São sorteados no formato brasileiro, mas não correspondem a um endereço ou a uma linha reais. Para testes que precisam de um CEP existente, use um CEP público conhecido e confira na Consulta de CEP.',
      },
      LOCAL_UTILITY_FAQ,
    ],
    related: ['utilitarios/validar-cpf-cnpj', 'utilitarios/lorem-ipsum', 'utilitarios/numeros-aleatorios'],
  },  'matematica-financas/porcentagem': {
    intro: [
      'Resolva as contas de porcentagem do dia a dia sem precisar lembrar a fórmula: quanto é 15% de um valor, que porcentagem uma parte representa do total, ou quanto fica um valor depois de um aumento ou de uma redução percentual.',
      'Útil para calcular gorjeta, comissão, reajuste de aluguel ou de salário, variação de preço e nota de prova.',
    ],
    steps: [
      'Escolha o que você quer calcular: "Quanto é X% de Y", "X é que % de Y" ou "Aumentar/diminuir um valor em X%".',
      'Preencha os dois campos (e a direção, no caso de aumento ou redução).',
      'Clique em calcular para ver a conta completa.',
    ],
    faq: [
      {
        question: 'Qual é a fórmula da porcentagem?',
        answer:
          'X% de Y é X ÷ 100 × Y (20% de 50 = 10). Para saber que porcentagem X é de Y, divida X por Y e multiplique por 100 (10 é 20% de 50).',
      },
      {
        question: 'Se um preço sobe 10% e depois cai 10%, volta ao valor original?',
        answer:
          'Não. 100 com aumento de 10% vira 110, e 110 com redução de 10% vira 99. A segunda porcentagem é calculada sobre o valor já alterado, por isso o resultado não volta ao ponto de partida.',
      },
      DECIMAL_INPUT_FAQ,
      LOCAL_UTILITY_FAQ,
    ],
    related: ['matematica-financas/desconto', 'matematica-financas/regra-de-tres', 'matematica-financas/margem-markup'],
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
  'dev-tools/json-formatter': {
    intro: [
      'Formate, valide e minifique JSON online. Cole o texto e escolha formatar, para ver com indentação de 2 espaços, ou minificar, para tirar todos os espaços e quebras de linha. Se o JSON tiver erro, a ferramenta mostra a mensagem com a posição do problema.',
      'Os valores ficam exatamente como você colou: números grandes, como IDs de 20 dígitos, não são arredondados, "1.10" continua "1.10" e chaves repetidas são mantidas. Só os espaços entre os elementos mudam.',
    ],
    steps: ['Cole o JSON no campo de texto.', 'Clique em formatar ou em minificar.', 'Copie o resultado ou baixe como arquivo .json.'],
    faq: [
      {
        question: 'Por que meu JSON é inválido?',
        answer:
          'Os erros mais comuns são vírgula depois do último item ({"a": 1,}), aspas simples no lugar de aspas duplas, chaves sem aspas ({a: 1}) e comentários, que o JSON não aceita. A mensagem de erro indica a posição onde a leitura parou.',
      },
      {
        question: 'A formatação muda algum valor?',
        answer:
          'Não. Muitos formatadores leem o JSON como objeto JavaScript e o escrevem de novo, o que arredonda números acima de 9.007.199.254.740.991 e descarta chaves repetidas. Aqui o texto original é só reindentado.',
      },
      LOCAL_UTILITY_FAQ,
    ],
    related: ['dev-tools/yaml-json', 'dev-tools/json-csv', 'dev-tools/jwt-decoder'],
  },
  'dev-tools/json-csv': {
    intro: [
      'Converta JSON em CSV e CSV em JSON, para levar dados de uma API para uma planilha ou o contrário. No sentido JSON → CSV, a entrada é uma lista de objetos, e o cabeçalho reúne todas as chaves que aparecem.',
      'No sentido CSV → JSON, a primeira linha é o cabeçalho, e o separador é detectado sozinho: vírgula, ponto e vírgula (o padrão do Excel em português) ou tab. Campos entre aspas podem ter vírgulas, aspas e quebras de linha.',
    ],
    steps: [
      'Escolha a direção: JSON → CSV ou CSV → JSON.',
      'Cole o conteúdo no campo de texto.',
      'Clique em converter e copie ou baixe o resultado.',
    ],
    faq: [
      {
        question: 'E se o JSON tiver objetos dentro de objetos?',
        answer:
          'CSV não tem como representar estrutura. Um valor aninhado, como {"cidade": "SP"} ou uma lista, vai para a célula como texto JSON, sem perder o conteúdo.',
      },
      {
        question: 'Os números do CSV viram números no JSON?',
        answer:
          'Não. CSV não diz o tipo de cada valor, então tudo vira texto: 30 sai como "30". Isso evita estragar valores como CEP e telefone, que começam com zero.',
      },
      {
        question: 'Como abro o CSV gerado no Excel?',
        answer:
          'O CSV gerado usa vírgula. No Excel em português, que espera ponto e vírgula, abrir com dois cliques pode pôr tudo numa coluna só. Use a importação de dados (Dados > De Texto/CSV) e escolha a vírgula como delimitador.',
      },
      {
        question: 'Por que deu erro de "colunas a mais"?',
        answer:
          'Uma linha tem mais valores que o cabeçalho, em geral por causa de um separador dentro de um valor sem aspas. A ferramenta avisa qual é a linha, em vez de descartar os valores extras.',
      },
      LOCAL_UTILITY_FAQ,
    ],
    related: ['dev-tools/json-formatter', 'dev-tools/yaml-json', 'pdf/excel-para-pdf'],
  },
  'dev-tools/yaml-json': {
    intro: [
      'Converta YAML em JSON e JSON em YAML. Útil para arquivos de configuração (Docker Compose, Kubernetes, GitHub Actions) e para levar dados entre ferramentas que usam um formato ou o outro.',
      'A leitura segue o YAML 1.2: "yes", "no", "on" e "off" continuam texto, e não viram verdadeiro ou falso. Âncoras e referências (&ancora e *ancora) são expandidas no JSON.',
    ],
    steps: [
      'Escolha a direção: YAML → JSON ou JSON → YAML.',
      'Cole o conteúdo no campo de texto.',
      'Clique em converter e copie ou baixe o resultado.',
    ],
    faq: [
      {
        question: 'Os comentários do YAML são mantidos?',
        answer: 'Não. JSON não tem comentários, então eles ficam de fora na conversão. Converter de volta para YAML não os recupera.',
      },
      {
        question: 'Funciona com vários documentos separados por "---"?',
        answer: 'Não. A ferramenta lê um documento por vez. Converta cada parte separadamente.',
      },
      LOCAL_UTILITY_FAQ,
    ],
    related: ['dev-tools/json-formatter', 'dev-tools/json-csv', 'dev-tools/cron-to-text'],
  },
  'dev-tools/base64': {
    intro: [
      'Codifique texto em Base64 e decodifique Base64 de volta para texto. Acentos e emojis funcionam, porque o texto é convertido em UTF-8 antes.',
      'Na decodificação, a ferramenta aceita também o Base64 de URL, com "-" e "_" (usado em tokens JWT), sem o "=" do final e com quebras de linha, como em anexos de e-mail.',
    ],
    steps: ['Escolha codificar ou decodificar.', 'Cole o texto ou o Base64.', 'Clique no botão e copie o resultado.'],
    faq: [
      {
        question: 'Base64 é criptografia?',
        answer:
          'Não. Base64 só troca a forma de escrever os dados, e qualquer pessoa decodifica sem senha. Não use para esconder informações.',
      },
      {
        question: 'Posso decodificar uma imagem ou um PDF em Base64?',
        answer:
          'Não nesta ferramenta: ela mostra texto. Quando o conteúdo é um arquivo, ela avisa em vez de mostrar caracteres quebrados.',
      },
      LOCAL_UTILITY_FAQ,
    ],
    related: ['dev-tools/url-encode', 'dev-tools/jwt-decoder', 'dev-tools/hash-generator'],
  },
  'dev-tools/url-encode': {
    intro: [
      'Codifique texto para usar com segurança numa URL e decodifique de volta. A codificação troca espaços, acentos e símbolos com significado especial na URL (& = ? / #) por sequências como %20, como faz o encodeURIComponent do JavaScript.',
      'É o que você precisa para montar um parâmetro de busca, um link de WhatsApp com mensagem ou um redirecionamento com outra URL dentro.',
    ],
    steps: ['Escolha codificar ou decodificar.', 'Cole o texto.', 'Clique no botão e copie o resultado.'],
    faq: [
      {
        question: 'Por que o espaço vira %20 e não "+"?',
        answer:
          'O %20 funciona em qualquer parte da URL. O "+" como espaço só vale em formulários (application/x-www-form-urlencoded). Pelo mesmo motivo, ao decodificar, um "+" continua "+".',
      },
      {
        question: 'Quais caracteres não são codificados?',
        answer: "Letras sem acento, números e - _ . ! ~ * ' ( ). Todo o resto vira %XX; um acento vira duas sequências, como á → %C3%A1.",
      },
      LOCAL_UTILITY_FAQ,
    ],
    related: ['dev-tools/base64', 'links/encurtar', 'dev-tools/json-formatter'],
  },
  'dev-tools/jwt-decoder': {
    intro: [
      'Veja o conteúdo de um token JWT: o header (algoritmo e tipo) e o payload (os dados, como usuário, permissões e validade), formatados como JSON.',
      'A ferramenta só decodifica: ela não verifica a assinatura, porque isso exige a chave secreta ou pública de quem emitiu o token. Um token decodificado aqui pode ter sido adulterado.',
    ],
    steps: ['Cole o token (as três partes separadas por ponto).', 'Clique em decodificar.', 'Veja o header e o payload.'],
    faq: [
      {
        question: 'É seguro colar meu token aqui?',
        answer:
          'O token não sai do seu navegador: a decodificação acontece no aparelho, sem envio para servidor. Ainda assim, um token válido dá acesso à conta enquanto não expira. Prefira tokens de teste ou já expirados.',
      },
      {
        question: 'Como sei quando o token expira?',
        answer:
          'O campo "exp" do payload é a validade, e "iat" é quando foi emitido, os dois em segundos desde 1970 (timestamp Unix). Para ver a data, cole o número no conversor de timestamp.',
      },
      {
        question: 'Por que o payload pode ser lido por qualquer um?',
        answer: 'Porque o JWT comum é só assinado, não criptografado. Não guarde senhas ou dados sensíveis no payload.',
      },
    ],
    related: ['dev-tools/timestamp-converter', 'dev-tools/base64', 'dev-tools/json-formatter'],
  },
  'dev-tools/consulta-dns': {
    intro: [
      'Veja os registros de DNS de um domínio: endereços do site (A e AAAA), apelidos (CNAME), servidores de e-mail (MX), servidores de DNS (NS) e textos (TXT).',
      'Se o domínio recebe e-mail, a ferramenta também mostra se ele tem SPF e DMARC, que dificultam o envio de mensagens falsas em nome dele.',
    ],
    steps: ['Digite o domínio ou cole o endereço do site.', 'Clique em consultar.', 'Veja os registros separados por tipo.'],
    faq: [
      {
        question: 'Mudei o DNS e ainda aparece o valor antigo. Por quê?',
        answer: 'As respostas ficam guardadas pelo tempo indicado em cada registro, o TTL. Até ele acabar, servidores podem devolver o valor antigo.',
      },
      {
        question: 'O que são SPF e DMARC?',
        answer: 'O SPF lista os servidores que podem enviar e-mail pelo domínio. O DMARC diz o que fazer com as mensagens que não passam na verificação: só observar, mandar para o spam ou recusar.',
      },
      {
        question: 'Quem recebe o domínio que eu digito?',
        answer: 'O serviço público de DNS da Cloudflare, que responde à consulta. Nada passa pelos servidores do Mil1.',
      },
    ],
    related: ['dev-tools/dados-dominio', 'utilitarios/localizador-ip', 'dev-tools/url-encode'],
  },
  'dev-tools/dados-dominio': {
    intro: [
      'Descubra quando um domínio foi registrado, quando vence, qual empresa cuida do registro e quais são os servidores de DNS dele.',
      'Se o domínio não existir no registro, a ferramenta avisa: ele pode estar livre para você registrar.',
    ],
    steps: ['Digite o domínio.', 'Clique em consultar.', 'Confira as datas e os servidores.'],
    faq: [
      {
        question: 'Por que o nome do dono não aparece?',
        answer: 'Porque pode ser o nome de uma pessoa. A ferramenta mostra só os dados técnicos do registro.',
      },
      {
        question: 'Funciona com qualquer final?',
        answer: 'Funciona com .br, .com, .org, .net, .dev e com mais de mil outros. Alguns, como .io, .co e .me, não oferecem essa consulta pública.',
      },
      {
        question: 'Se aparecer que não está registrado, posso comprar?',
        answer: 'Provavelmente, mas confirme em uma empresa de registro. Alguns nomes são reservados, e outra pessoa pode registrar antes.',
      },
    ],
    related: ['dev-tools/consulta-dns', 'utilitarios/localizador-ip', 'dev-tools/perfil-github'],
  },
  'dev-tools/pacote-npm': {
    intro: [
      'Consulte um pacote do npm antes de instalar: versão atual, licença, tamanho, dependências e um gráfico de downloads do último ano.',
      'A ferramenta também procura falhas de segurança conhecidas da versão na base aberta OSV e avisa se o autor não recomenda mais o pacote.',
    ],
    steps: ['Digite o nome do pacote. Para uma versão específica, use nome@versão.', 'Clique em consultar.', 'Confira os avisos e as falhas conhecidas.'],
    faq: [
      {
        question: 'Sem falhas conhecidas, o pacote é seguro?',
        answer: 'Não há garantia. A ferramenta mostra só o que já foi publicado sobre aquela versão, e não verifica as dependências dela. No seu projeto, rode também npm audit.',
      },
      {
        question: 'O número de downloads é de pessoas?',
        answer: 'Não. Ele inclui robôs e servidores que instalam os pacotes automaticamente, muitas vezes por dia.',
      },
      {
        question: 'Posso ver uma versão antiga?',
        answer: 'Sim. Escreva a versão depois de um arroba, como em lodash@4.17.15.',
      },
    ],
    related: ['dev-tools/falhas-bibliotecas', 'dev-tools/comparar-bibliotecas', 'dev-tools/pacote-python'],
  },
  'dev-tools/falhas-bibliotecas': {
    intro: [
      'Descubra se as bibliotecas do seu projeto têm falhas de segurança já publicadas, como a do Log4j, e em que versão cada uma foi corrigida.',
      'Aceita uma lista ou o arquivo inteiro: pom.xml, build.gradle, package.json, package-lock.json, requirements.txt, go.mod, .csproj, Cargo.toml e Gemfile.lock.',
    ],
    steps: ['Escolha a linguagem.', 'Cole a lista ou o conteúdo do arquivo.', 'Clique em procurar falhas e veja a versão que corrige cada uma.'],
    faq: [
      {
        question: 'Meu arquivo é enviado para algum lugar?',
        answer: 'O arquivo é lido no navegador. Só os nomes e as versões das bibliotecas são enviados ao OSV.dev e ao deps.dev.',
      },
      {
        question: 'Por que meu pom.xml mostra bibliotecas sem versão?',
        answer: 'Com Spring Boot, a versão vem do projeto pai. Rode mvn dependency:list no projeto e cole o resultado: ele traz a versão de todas, inclusive as indiretas.',
      },
      {
        question: 'Nenhuma falha conhecida quer dizer que é seguro?',
        answer: 'Não. Quer dizer que nada foi publicado sobre aquela versão. Repita a busca de tempos em tempos, porque falhas novas aparecem.',
      },
    ],
    related: ['dev-tools/comparar-bibliotecas', 'dev-tools/pacote-npm', 'dev-tools/pacote-python'],
  },
  'dev-tools/comparar-bibliotecas': {
    intro: [
      'Coloque de 2 a 4 bibliotecas lado a lado antes de escolher: versão atual, data, licença, estrelas no GitHub e falhas conhecidas.',
      'Funciona com Java, JavaScript, Python, Go, C#, Rust e Ruby. Para o npm, mostra também os downloads da semana e as dependências.',
    ],
    steps: ['Escolha a linguagem.', 'Digite de 2 a 4 nomes, separados por vírgula.', 'Clique em comparar.'],
    faq: [
      {
        question: 'Qual é a melhor biblioteca?',
        answer: 'A tabela não dá nota. Popularidade não é qualidade: olhe também a licença, a data da última versão e a documentação.',
      },
      {
        question: 'Como escrevo o nome de uma biblioteca Java?',
        answer: 'Use grupo:artefato, como com.google.code.gson:gson. É o groupId e o artifactId do Maven.',
      },
      {
        question: 'O que são dependências diretas?',
        answer: 'São as bibliotecas de que ela precisa e que vêm junto na instalação. Cada uma pode trazer outras, e todas precisam ser mantidas atualizadas.',
      },
    ],
    related: ['dev-tools/falhas-bibliotecas', 'dev-tools/pacote-npm', 'dev-tools/pacote-python'],
  },
  'dev-tools/pacote-python': {
    intro: [
      'Consulte um pacote do PyPI antes de instalar: versão atual, licença, versão do Python, dependências e tamanho.',
      'A ferramenta também procura falhas de segurança conhecidas e avisa se o autor retirou a versão.',
    ],
    steps: ['Digite o nome do pacote. Para uma versão específica, use nome==versão.', 'Clique em consultar.', 'Confira os avisos e as falhas conhecidas.'],
    faq: [
      {
        question: 'Posso colar o comando do pip?',
        answer: 'Sim. Um texto como pip install requests também funciona.',
      },
      {
        question: 'O que é uma versão retirada?',
        answer: 'É uma versão que o autor pediu para não usar mais, em geral por causa de um defeito. O pip só a instala se você pedir o número exato.',
      },
      {
        question: 'Por que não aparecem os downloads?',
        answer: 'O serviço que publica os downloads do PyPI não permite a consulta direta pelo navegador.',
      },
    ],
    related: ['dev-tools/falhas-bibliotecas', 'dev-tools/comparar-bibliotecas', 'dev-tools/perfil-github'],
  },
  'dev-tools/perfil-github': {
    intro: [
      'Veja um resumo público de um usuário ou de uma organização do GitHub: desde quando está lá, seguidores, linguagens mais usadas e repositórios mais populares.',
      'As linguagens são contadas por repositório, e as cópias de projetos de outras pessoas ficam de fora.',
    ],
    steps: ['Digite o nome de usuário ou cole o endereço do perfil.', 'Clique em consultar.', 'Toque em um repositório para abrir no GitHub.'],
    faq: [
      {
        question: 'Apareceu que o limite acabou. O que é isso?',
        answer: 'O GitHub permite 60 consultas sem login por hora em cada rede, e cada busca usa duas. Espere um pouco e tente de novo.',
      },
      {
        question: 'Os repositórios privados aparecem?',
        answer: 'Não. A ferramenta só vê o que qualquer pessoa vê no GitHub.',
      },
      {
        question: 'Por que uma linguagem que eu uso não aparece?',
        answer: 'A ferramenta considera só a linguagem principal de cada repositório, e no máximo os 100 atualizados mais recentemente.',
      },
    ],
    related: ['dev-tools/pacote-npm', 'dev-tools/dados-dominio', 'dev-tools/markdown-to-html'],
  },
  'dev-tools/uuid-generator': {
    intro: [
      'Gere UUIDs versão 4, identificadores aleatórios de 128 bits no formato 8-4-4-4-12 (por exemplo, 3f2b8c1e-…). São usados como chave em bancos de dados, nomes de arquivo e IDs de requisição.',
      'Dá para gerar de 1 a 100 de uma vez e baixar a lista como arquivo .txt, um por linha. Os UUIDs são sorteados pelo gerador criptográfico do navegador (crypto.randomUUID).',
    ],
    steps: ['Escolha quantos UUIDs quer (de 1 a 100).', 'Clique em gerar.', 'Copie a lista ou baixe como .txt.'],
    faq: [
      {
        question: 'Um UUID pode se repetir?',
        answer:
          'Na prática, não. São 122 bits aleatórios: seria preciso gerar bilhões por segundo durante muitos anos para ter uma chance real de repetição.',
      },
      {
        question: 'Qual a diferença para o UUID v7?',
        answer:
          'O v7 começa com a data e a hora, então os IDs saem em ordem de criação, o que ajuda índices de banco de dados. Esta ferramenta gera só o v4, que é todo aleatório.',
      },
      LOCAL_UTILITY_FAQ,
    ],
    related: ['dev-tools/hash-generator', 'utilitarios/gerador-senha', 'dev-tools/timestamp-converter'],
  },
  'dev-tools/hash-generator': {
    intro: [
      'Gere o hash SHA-1, SHA-256, SHA-384 ou SHA-512 de um texto, em hexadecimal. O texto é convertido em UTF-8 antes, como na maioria das linguagens, então o resultado bate com o de outras ferramentas.',
      'O cálculo usa a criptografia nativa do navegador (Web Crypto). MD5 não é oferecido de propósito, porque é considerado quebrado.',
    ],
    steps: ['Escolha o algoritmo (o padrão é SHA-256).', 'Digite ou cole o texto.', 'Clique em gerar hash e copie o resultado.'],
    faq: [
      {
        question: 'Posso usar para guardar senhas?',
        answer:
          'Não. SHA é rápido demais para isso: um atacante testa bilhões de senhas por segundo. Para senhas, use algoritmos lentos e com salt, como bcrypt, scrypt ou Argon2.',
      },
      {
        question: 'Dá para gerar o hash de um arquivo?',
        answer:
          'Não, só de texto. Um espaço ou uma quebra de linha a mais muda o hash inteiro, então confira se o texto colado é exatamente o mesmo.',
      },
      LOCAL_UTILITY_FAQ,
    ],
    related: ['dev-tools/base64', 'dev-tools/uuid-generator', 'utilitarios/gerador-senha'],
  },
  'dev-tools/timestamp-converter': {
    intro: [
      'Converta timestamp Unix em data e data em timestamp Unix. O timestamp é o número de segundos (ou milissegundos) desde 1º de janeiro de 1970 em UTC, usado em bancos de dados, logs e tokens.',
      'A data pode ser digitada no formato brasileiro (01/02/2024 14:30) ou em ISO 8601 (2024-02-01T14:30:00Z). Sem fuso, vale o horário do seu aparelho. O resultado mostra a data lida, para você conferir.',
    ],
    steps: [
      'Para ver uma data: cole o timestamp, escolha segundos ou milissegundos e clique em converter para data.',
      'Para gerar um timestamp: digite a data e clique em converter para timestamp.',
      'Use o botão "Usar agora" para pegar o timestamp do momento atual.',
    ],
    faq: [
      {
        question: 'Como sei se o timestamp está em segundos ou milissegundos?',
        answer:
          'Hoje, em segundos, ele tem 10 dígitos; em milissegundos, 13. Se você escolher segundos para um número de milissegundos, a ferramenta avisa, porque a data cairia milhares de anos no futuro.',
      },
      {
        question: '01/02/2024 é 1º de fevereiro ou 2 de janeiro?',
        answer:
          '1º de fevereiro: a ferramenta lê dia/mês/ano, no formato brasileiro. Para evitar dúvida em qualquer lugar, use o formato ISO, aaaa-mm-dd.',
      },
      {
        question: 'Por que a data "local" é diferente da UTC?',
        answer:
          'O timestamp é o mesmo instante no mundo todo. UTC é o horário de referência, e o local é esse instante no fuso do seu aparelho: no horário de Brasília, 3 horas a menos.',
      },
      LOCAL_UTILITY_FAQ,
    ],
    related: ['dev-tools/jwt-decoder', 'produtividade/diferenca-datas', 'dev-tools/cron-to-text'],
  },
  'dev-tools/color-converter': {
    intro: [
      'Converta uma cor entre HEX, RGB e HSL, e veja uma amostra dela. Cole a cor como aparece no CSS ou no DevTools do navegador: #ff6600, #f60, rgb(255, 102, 0), rgb(255 102 0) ou hsl(24, 100%, 50%).',
      'O resultado sai nos três formatos de uma vez, prontos para copiar para o CSS.',
    ],
    steps: ['Digite ou cole a cor.', 'Clique em converter.', 'Copie o formato que precisar.'],
    faq: [
      {
        question: 'E a transparência (alpha)?',
        answer:
          'A ferramenta aceita cores com transparência, como rgba(255, 0, 0, 0.5) ou #ff000080, mas converte só a cor. Quando há transparência, ela avisa que os valores mostrados são da cor opaca.',
      },
      {
        question: 'Por que converter de HSL para RGB e voltar dá um número um pouco diferente?',
        answer:
          'Os valores são arredondados para inteiros em cada formato. A diferença costuma ser de 1 ponto e não é visível na tela.',
      },
      LOCAL_UTILITY_FAQ,
    ],
    related: ['utilitarios/paleta-de-cores-gerador', 'imagens/paleta-de-cores', 'utilitarios/gradiente-css'],
  },
  'dev-tools/case-converter': {
    intro: [
      'Converta um texto entre os estilos de escrita usados em programação: camelCase, PascalCase, snake_case, kebab-case e CONSTANT_CASE, além de Title Case e Sentence case. Todos os resultados aparecem de uma vez, enquanto você digita.',
      'A entrada pode estar em qualquer um desses estilos, ou ser uma frase com espaços. Acentos são mantidos: "data de criação" vira dataDeCriação.',
    ],
    steps: ['Digite ou cole o texto.', 'Veja o texto em todos os estilos.', 'Copie o que precisar.'],
    faq: [
      {
        question: 'Quando usar cada estilo?',
        answer:
          'camelCase é comum em variáveis de JavaScript e Java; PascalCase, em nomes de classes; snake_case, em Python e colunas de banco de dados; kebab-case, em URLs e classes CSS; CONSTANT_CASE, em constantes e variáveis de ambiente.',
      },
      {
        question: 'Como ficam siglas, como "HTTPResponse"?',
        answer: 'A sigla vira uma palavra só: HTTPResponse fica http_response em snake_case e httpResponse em camelCase.',
      },
      LOCAL_UTILITY_FAQ,
    ],
    related: ['dev-tools/url-encode', 'utilitarios/lorem-ipsum', 'dev-tools/json-formatter'],
  },
  'dev-tools/regex-tester': {
    intro: [
      'Teste uma expressão regular contra um texto e veja todas as ocorrências, com a posição de cada uma e os grupos capturados. A sintaxe é a do JavaScript (a mesma de TypeScript e Node.js), com as flags i, m, s, u e as demais.',
      'Todas as ocorrências são listadas, mesmo sem a flag g. A tabela mostra até 1.000 e informa o total. A regex roda separada da página, com limite de 2 segundos, então um padrão que trave não congela o navegador.',
    ],
    steps: [
      'Digite o padrão, sem as barras (\\d+ em vez de /\\d+/).',
      'Se quiser, informe as flags, como i para ignorar maiúsculas e minúsculas.',
      'Cole o texto de teste e clique em testar.',
    ],
    faq: [
      {
        question: 'Por que minha regex "demorou mais de 2 segundos"?',
        answer:
          'Padrões com repetição dentro de repetição, como (a+)+ ou (.*)*, podem testar um número enorme de combinações quando o texto quase casa (backtracking catastrófico). Reescreva sem o aninhamento, por exemplo a+ no lugar de (a+)+.',
      },
      {
        question: 'Funciona com regex de Python, PHP ou Java?',
        answer:
          'A base é a mesma, mas há diferenças: lookbehind, grupos nomeados e algumas classes variam entre linguagens. O resultado aqui é o do JavaScript; confira na linguagem de destino.',
      },
      {
        question: 'A posição começa do zero?',
        answer: 'Sim. A posição é o índice do primeiro caractere da ocorrência no texto, contando do zero, como em JavaScript.',
      },
      LOCAL_UTILITY_FAQ,
    ],
    related: ['dev-tools/diff-texto', 'dev-tools/case-converter', 'dev-tools/url-encode'],
  },
  'dev-tools/cron-to-text': {
    intro: [
      'Entenda uma expressão cron em português: cole o agendamento e veja o que ele significa, como "Às 09:00, de segunda-feira a sexta-feira" para 0 9 * * 1-5.',
      'Aceita o formato de 5 campos (minuto, hora, dia do mês, mês e dia da semana), o de 6 ou 7 campos, com segundos no início e ano no fim (usado no Quartz e no Spring), nomes como MON e JAN, e os recursos L, W e #. A ferramenta também avisa sobre armadilhas comuns.',
    ],
    steps: ['Cole a expressão cron.', 'Clique em explicar.', 'Leia a descrição e os avisos, se houver.'],
    faq: [
      {
        question: '"0 0 13 * 5" roda só na sexta-feira 13?',
        answer:
          'Não. No cron padrão, quando o dia do mês e o dia da semana estão preenchidos, a tarefa roda se qualquer um dos dois bater: todo dia 13 e toda sexta-feira. A ferramenta avisa quando isso acontece.',
      },
      {
        question: 'Domingo é 0 ou 7?',
        answer: 'Os dois. No cron, 0 e 7 são domingo, 1 é segunda-feira e 6 é sábado. Também dá para usar SUN, MON etc.',
      },
      {
        question: 'Em que fuso horário o cron roda?',
        answer:
          'No fuso do servidor ou do serviço que executa o agendamento, que muitas vezes é UTC (3 horas à frente de Brasília). A descrição mostra o horário como escrito na expressão, sem converter fuso.',
      },
      LOCAL_UTILITY_FAQ,
    ],
    related: ['dev-tools/timestamp-converter', 'dev-tools/regex-tester', 'dev-tools/yaml-json'],
  },
  'dev-tools/diff-texto': {
    intro: [
      'Compare duas versões de um texto e veja, linha por linha, o que foi adicionado (+), removido (-) ou mantido. Útil para revisar alterações num contrato, num arquivo de configuração ou num trecho de código.',
      'A comparação procura o maior conjunto de linhas iguais na mesma ordem, parecido com o git diff. Cada texto pode ter até 1.000 linhas.',
    ],
    steps: ['Cole o texto original no primeiro campo.', 'Cole o texto modificado no segundo.', 'Clique em comparar.'],
    faq: [
      {
        question: 'Mostra o que mudou dentro de uma linha?',
        answer: 'Não. A comparação é por linha inteira: uma linha com uma letra diferente aparece como removida e adicionada de novo.',
      },
      {
        question: 'Espaços no fim da linha contam como diferença?',
        answer: 'Sim. Uma linha só é igual à outra se for idêntica, inclusive nos espaços e na diferença entre maiúsculas e minúsculas.',
      },
      LOCAL_UTILITY_FAQ,
    ],
    related: ['dev-tools/regex-tester', 'dev-tools/json-formatter', 'dev-tools/markdown-to-html'],
  },
  'dev-tools/html-formatter': {
    intro: [
      'Formate HTML com indentação de 2 espaços, uma tag por linha, para deixar legível um trecho copiado de uma página ou gerado sem quebras. O CSS e o JavaScript dentro de <style> e <script> também são indentados.',
      'O conteúdo de <pre> e <textarea> fica exatamente como estava, e elementos de texto como <span> e <b> continuam na mesma linha, para não criar espaços que mudariam a aparência da página.',
    ],
    steps: ['Cole o HTML.', 'Clique em formatar.', 'Copie o resultado ou baixe como .html.'],
    faq: [
      {
        question: 'A ferramenta valida o HTML?',
        answer: 'Não. Ela só reorganiza o que recebe, sem apontar tags não fechadas ou atributos inválidos. Para validar, use o validador do W3C.',
      },
      LOCAL_UTILITY_FAQ,
    ],
    related: ['dev-tools/css-formatter', 'dev-tools/js-formatter', 'dev-tools/markdown-to-html'],
  },
  'dev-tools/css-formatter': {
    intro: [
      'Formate CSS com indentação de 2 espaços e uma propriedade por linha, para ler um CSS minificado ou organizar um arquivo bagunçado. Regras dentro de @media também são indentadas.',
      'Valores como calc(100% - 10px), textos em content e áreas de grid ficam como estavam.',
    ],
    steps: ['Cole o CSS.', 'Clique em formatar.', 'Copie o resultado ou baixe como .css.'],
    faq: [
      {
        question: 'A ferramenta minifica CSS?',
        answer: 'Não, ela só formata. Para minificar, use o bundler do projeto (Vite, webpack, esbuild), que já faz isso no build.',
      },
      {
        question: 'Funciona com SCSS ou Less?',
        answer: 'Em boa parte, porque a sintaxe é parecida, mas a ferramenta é feita para CSS e não conhece recursos específicos deles. Confira o resultado.',
      },
      LOCAL_UTILITY_FAQ,
    ],
    related: ['dev-tools/html-formatter', 'utilitarios/gradiente-css', 'dev-tools/color-converter'],
  },
  'dev-tools/js-formatter': {
    intro: [
      'Formate JavaScript com indentação de 2 espaços, para ler um código minificado ou colado sem quebras de linha. Funciona com a sintaxe moderna (arrow functions, classes, ?. e ??) e mantém JSX intacto.',
      'Template strings, expressões regulares e quebras de linha que importam para o código (como depois de return) são preservadas.',
    ],
    steps: ['Cole o código.', 'Clique em formatar.', 'Copie o resultado ou baixe como .js.'],
    faq: [
      {
        question: 'A ferramenta encontra erros no código?',
        answer: 'Não. Ela só reorganiza o texto, sem verificar se o código é válido. Um erro de sintaxe continua lá depois de formatar.',
      },
      {
        question: 'Funciona com TypeScript?',
        answer: 'Na maioria dos casos, sim, porque TypeScript é JavaScript com tipos. Em sintaxe mais avançada de tipos, o resultado pode ficar estranho: confira antes de usar.',
      },
      LOCAL_UTILITY_FAQ,
    ],
    related: ['dev-tools/json-formatter', 'dev-tools/html-formatter', 'dev-tools/regex-tester'],
  },
  'dev-tools/sql-formatter': {
    intro: [
      'Formate consultas SQL com cada cláusula (SELECT, FROM, WHERE, JOIN) e cada coluna na própria linha. Escolha o dialeto ou deixe no automático, que reconhece SQL padrão, PostgreSQL, MySQL e MariaDB, SQL Server, Oracle, SQLite e BigQuery e diz qual usou.',
      'Só os espaços e as quebras de linha mudam: palavras-chave mantêm as maiúsculas e minúsculas originais, e textos entre aspas e comentários ficam como estavam.',
    ],
    steps: [
      'Cole a consulta.',
      'Se quiser, escolha o dialeto do banco; o padrão é automático.',
      'Clique em formatar e copie ou baixe o resultado.',
    ],
    faq: [
      {
        question: 'Por que deu "SQL inválido" numa consulta que funciona no meu banco?',
        answer:
          'O formatador precisa entender a sintaxe para indentar. Se o automático não reconhecer um recurso específico do seu banco, escolha o dialeto na lista. Consultas incompletas, com parênteses abertos por exemplo, também dão erro.',
      },
      {
        question: 'A formatação muda o resultado da consulta?',
        answer:
          'Não. A ferramenta confere que, tirando os espaços, o texto formatado é igual ao original. Se um dialeto mudasse algo, ele é descartado.',
      },
      LOCAL_UTILITY_FAQ,
    ],
    related: ['dev-tools/json-formatter', 'dev-tools/js-formatter', 'dev-tools/diff-texto'],
  },
  'dev-tools/markdown-to-html': {
    intro: [
      'Converta texto em Markdown para HTML: títulos, negrito, listas, links, imagens e blocos de código viram as tags correspondentes. Também aceita o Markdown do GitHub, com tabelas, listas de tarefas ([x]), texto riscado (~~) e links automáticos.',
      'O resultado é o código HTML, pronto para copiar ou baixar, e não uma pré-visualização da página.',
    ],
    steps: ['Cole o Markdown.', 'Clique em converter.', 'Copie o HTML ou baixe como .html.'],
    faq: [
      {
        question: 'O HTML escrito dentro do Markdown é mantido?',
        answer:
          'Sim, passa direto para o resultado, como manda o Markdown. Se você for publicar Markdown escrito por outras pessoas, limpe o HTML gerado (com uma biblioteca como DOMPurify) para não abrir espaço para scripts maliciosos.',
      },
      {
        question: 'O arquivo baixado é uma página completa?',
        answer: 'Não. É só o trecho convertido, sem <html>, <head> e estilos. Cole dentro da sua página ou do seu modelo.',
      },
      LOCAL_UTILITY_FAQ,
    ],
    related: ['dev-tools/html-formatter', 'dev-tools/diff-texto', 'utilitarios/lorem-ipsum'],
  },
  'links/encurtar': {
    intro: [
      'Transforme um endereço longo, cheio de parâmetros, num link curto para mandar por mensagem, colocar numa bio ou imprimir. Quem abre o link curto é levado direto para o endereço original.',
      'Não precisa de cadastro. Pode colar o endereço com ou sem o https://: "exemplo.com/pagina" funciona.',
    ],
    steps: ['Cole o endereço que quer encurtar.', 'Clique em encurtar.', 'Copie o link curto ou use o botão de compartilhar.'],
    faq: [
      {
        question: 'O link curto expira?',
        answer: 'Não. O link continua funcionando sem prazo de validade, enquanto o endereço original existir.',
      },
      {
        question: 'Posso editar ou apagar um link depois de criado?',
        answer:
          'Não. Como não há cadastro, não há como provar quem criou cada link, então ele não pode ser alterado. Se errou o endereço, crie um link novo.',
      },
      {
        question: 'Por que meu endereço foi recusado?',
        answer:
          'São aceitos endereços http e https completos, com domínio (exemplo.com). Ficam de fora: endereços de rede interna (localhost, 192.168.x.x, 10.x.x.x), que só abririam no aparelho de quem clica, e endereços com usuário e senha antes do "@", formato usado para disfarçar o site de destino. O limite é de 8192 caracteres.',
      },
      {
        question: 'Os cliques no link são contados?',
        answer:
          'Cada acesso é registrado só com a data e a hora, sem ligar o clique a quem clicou. A contagem ainda não aparece para quem criou o link.',
      },
    ],
    related: ['utilitarios/qr-code', 'dev-tools/url-encode', 'utilitarios/leitor-qr-code'],
  },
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
  'utilitarios/animais-plantas': {
    intro: [
      'Procure um animal, uma planta ou um fungo pelo nome popular ou científico e veja fotos, um resumo, a classificação e o risco de extinção.',
      'Um mapa mostra onde a espécie já foi registrada no mundo, com a lista de estados do Brasil.',
    ],
    steps: ['Digite o nome popular ou científico.', 'Escolha a espécie na lista.', 'Veja as fotos, o mapa e a classificação. Toque em um grupo, como a família, para abrir a página dele.'],
    faq: [
      {
        question: 'Por que o mesmo nome mostra várias espécies?',
        answer: 'O nome popular muda de região para região e costuma servir para mais de uma espécie. O nome científico é único.',
      },
      {
        question: 'O mapa mostra onde a espécie vive?',
        answer: 'Mostra onde alguém a registrou. Zoológicos, jardins e museus também entram, e regiões pouco visitadas ficam vazias mesmo que ela viva lá.',
      },
      {
        question: 'Posso usar as fotos?',
        answer: 'Depende da licença escrita embaixo de cada uma. A maioria pede o nome do autor e proíbe o uso comercial.',
      },
      {
        question: 'Serve para saber se um cogumelo é comestível?',
        answer: 'Não. Espécies venenosas são muito parecidas com as comestíveis. Só um especialista, com o cogumelo na mão, pode dizer.',
      },
    ],
    related: ['utilitarios/neste-dia', 'geografia/perto-de-mim', 'geografia/mapa-do-brasil'],
  },
  'utilitarios/livros': {
    intro: [
      'Procure um livro pelo título, pelo autor ou pelo ISBN, o código de barras da contracapa.',
      'Com o ISBN, você vê a editora, o ano, as páginas e a capa daquela edição.',
    ],
    steps: ['Digite o título, o autor ou o ISBN.', 'Clique em consultar.', 'Abra um livro para ver mais na Open Library.'],
    faq: [
      {
        question: 'O que é o ISBN?',
        answer: 'É o número que identifica uma edição de um livro. Tem 13 dígitos nos livros atuais e 10 nos anteriores a 2007.',
      },
      {
        question: 'Dá para ler o livro aqui?',
        answer: 'Não. A página mostra os dados do livro. A Open Library empresta a versão digital de alguns.',
      },
      {
        question: 'Por que falta a capa ou a editora?',
        answer: 'As bases são abertas e nem todo livro está completo. Um ISBN brasileiro costuma trazer pelo menos o título e a editora.',
      },
    ],
    related: ['utilitarios/dicionario-ingles', 'utilitarios/neste-dia', 'utilitarios/codigo-de-barras'],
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
  'links/link-whatsapp': {
    intro: [
      'Crie um link que abre a conversa no WhatsApp direto com o seu número, sem a pessoa precisar salvar o contato. Útil para bio de rede social, anúncio, cartão de visita e site.',
      'Dá para deixar uma mensagem pronta: ela aparece escrita na conversa, e quem clicou só precisa enviar. O link usa o endereço oficial do WhatsApp, wa.me.',
    ],
    steps: ['Digite o número com DDD.', 'Se quiser, escreva a mensagem que já deve aparecer pronta.', 'Clique em gerar, teste e copie o link.'],
    faq: [
      {
        question: 'A mensagem é enviada sozinha?',
        answer: 'Não. O link só abre a conversa com o texto preenchido. A pessoa pode mudar o texto e precisa tocar em enviar.',
      },
      {
        question: 'Funciona com número de outro país?',
        answer: 'Sim. Comece com + e o código do país, como +351 para Portugal. Sem o +, o número é tratado como brasileiro.',
      },
      {
        question: 'A ferramenta confere se o número tem WhatsApp?',
        answer: 'Não. Ela confere só o formato do número. Use o botão de teste para ver se a conversa abre com o contato certo.',
      },
      LOCAL_UTILITY_FAQ,
    ],
    related: ['links/encurtar', 'utilitarios/qr-code', 'utilitarios/gerador-pix'],
  },
  'dev-tools/xml-json': {
    intro: [
      'Converta XML em JSON, ou JSON em XML, direto no navegador. Serve para notas fiscais eletrônicas, feeds e respostas de sistemas antigos.',
      'Atributos viram chaves com @, e elementos repetidos viram listas.',
    ],
    steps: [
      'Escolha a direção.',
      'Cole o conteúdo.',
      'Clique em converter e copie ou baixe o resultado.',
    ],
    faq: [
      {
        question: 'Por que os números saem entre aspas no JSON?',
        answer: 'XML não tem tipos: tudo é texto. Converter sozinho faria um CEP 01310 perder o zero.',
      },
      {
        question: 'O arquivo é enviado para algum lugar?',
        answer: 'Não. A conversão acontece no seu navegador, inclusive de uma nota fiscal.',
      },
      {
        question: 'Converter e voltar dá o mesmo arquivo?',
        answer: 'Quase sempre o mesmo conteúdo, mas não o mesmo texto: comentários são descartados, e a ordem de elementos com nomes intercalados pode mudar.',
      },
    ],
    related: ['dev-tools/yaml-json', 'dev-tools/json-csv', 'dev-tools/json-formatter'],
  },
  'dev-tools/json-java': {
    intro: [
      'Cole um exemplo de JSON e receba as classes Java prontas: records ou classes com get e set.',
      'O tipo de cada número é escolhido pelo tamanho (int, long, BigInteger ou double), e campos que podem faltar usam Integer no lugar de int.',
    ],
    steps: [
      'Cole um JSON de exemplo.',
      'Escolha o nome e o formato.',
      'Clique em gerar e copie ou baixe o código.',
    ],
    faq: [
      {
        question: 'Quando aparece @JsonProperty?',
        answer: 'Quando o nome no JSON não serve em Java, como user-name ou class. A anotação é da biblioteca Jackson, usada pelo Spring.',
      },
      {
        question: 'Por que um campo virou Object?',
        answer: 'Porque o exemplo só tinha valor nulo, lista vazia ou tipos misturados. Use um exemplo mais completo.',
      },
      {
        question: 'Posso usar para dinheiro?',
        answer: 'Número com casas decimais vira double. Para dinheiro, troque por BigDecimal.',
      },
    ],
    related: ['dev-tools/json-typescript', 'dev-tools/json-formatter', 'dev-tools/yaml-json'],
  },
  'dev-tools/sub-rede-ipv4': {
    intro: [
      'Digite um endereço com prefixo ou máscara e veja a rede, a faixa de endereços para aparelhos, o broadcast e a máscara.',
      'Também divide a rede em redes menores, com a faixa de cada uma.',
    ],
    steps: [
      'Digite o endereço, como 192.168.0.10/24.',
      'Confira os dados da rede.',
      'Se precisar, escolha em quantas redes dividir.',
    ],
    faq: [
      {
        question: 'O que é o /24?',
        answer: 'É quantos dos 32 bits do endereço identificam a rede. Quanto maior o número, menor a rede: um /24 tem 254 endereços para aparelhos.',
      },
      {
        question: 'Por que dois endereços ficam de fora?',
        answer: 'O primeiro identifica a rede, e o último é o de broadcast, que fala com todos os aparelhos.',
      },
      {
        question: 'Funciona com IPv6?',
        answer: 'Não. A calculadora é só para IPv4.',
      },
    ],
    related: ['dev-tools/consulta-dns', 'utilitarios/localizador-ip', 'dev-tools/bases-numericas'],
  },
  'dev-tools/bases-numericas': {
    intro: [
      'Converta um número inteiro entre binário, octal, decimal e hexadecimal, vendo os quatro ao mesmo tempo.',
      'Números enormes são convertidos sem arredondar, até mil algarismos.',
    ],
    steps: [
      'Escolha a base em que o número está.',
      'Digite o número.',
      'Copie o resultado na base que precisar.',
    ],
    faq: [
      {
        question: 'Posso digitar com 0x ou 0b?',
        answer: 'Sim, desde que combine com a base escolhida. Espaços e sublinhados entre os algarismos também são aceitos.',
      },
      {
        question: 'Converte números com vírgula?',
        answer: 'Não, só inteiros, positivos ou negativos.',
      },
      {
        question: 'Como fica o número negativo em binário?',
        answer: 'Com o sinal de menos na frente. Não é o complemento de dois, que depende do tamanho escolhido, como 8 ou 32 bits.',
      },
    ],
    related: ['dev-tools/sub-rede-ipv4', 'dev-tools/color-converter', 'produtividade/conversor-armazenamento'],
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
  'dev-tools/json-typescript': {
    intro: [
      'Cole um exemplo de JSON, como a resposta de uma API, e receba as interfaces TypeScript prontas para copiar ou baixar em um arquivo .ts.',
      'Objetos dentro de objetos viram interfaces separadas. Numa lista, os itens são comparados entre si: o campo que falta em algum deles sai como opcional, e valores de tipos diferentes viram união, como string | number.',
    ],
    steps: ['Cole o JSON.', 'Escolha o nome do tipo principal.', 'Clique em gerar e copie ou baixe o resultado.'],
    faq: [
      {
        question: 'Por que um campo saiu só como null?',
        answer: 'Porque no exemplo ele só aparece como null, e não dá para saber o tipo real. Use um exemplo com o campo preenchido ou ajuste o tipo à mão.',
      },
      {
        question: 'Datas viram Date?',
        answer: 'Não. JSON não tem tipo de data: ela chega como texto, então o tipo certo para a resposta da API é string.',
      },
      {
        question: 'O que acontece se o JSON tiver erro?',
        answer: 'A ferramenta mostra a linha e a coluna do primeiro erro e mantém o texto para você corrigir.',
      },
      LOCAL_UTILITY_FAQ,
    ],
    related: ['dev-tools/json-formatter', 'dev-tools/json-csv', 'dev-tools/yaml-json'],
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
  'utilitarios/gerador-pix': {
    intro: [
      'Crie um QR Code Pix e o código copia e cola a partir da sua chave, com ou sem valor definido. Útil para balcão de loja, cobrança por mensagem, vaquinha e cartaz de evento.',
      'O código segue o padrão do Banco Central para Pix estático: ele não expira e pode ser pago várias vezes. Se você deixar o valor em branco, quem paga digita quanto vai enviar.',
    ],
    steps: [
      'Escolha o tipo da chave e digite a chave Pix.',
      'Preencha nome e cidade de quem recebe e, se quiser, valor e descrição.',
      'Clique em gerar, teste no app do seu banco e confira o nome antes de divulgar.',
    ],
    faq: [
      {
        question: 'A ferramenta avisa quando o Pix é pago?',
        answer: 'Não. O QR Code estático só leva os dados do pagamento. Confira o recebimento sempre no app do seu banco, não no comprovante enviado por quem pagou.',
      },
      {
        question: 'Vocês cobram taxa ou recebem o dinheiro?',
        answer: 'Não. O dinheiro vai direto de quem paga para a conta ligada à chave. O site só monta o código e não participa do pagamento.',
      },
      {
        question: 'Por que meu nome aparece sem acento ou cortado no código?',
        answer: 'O padrão limita o nome a 25 letras e a cidade a 15, e tiramos os acentos para evitar erro de leitura. Na hora de pagar, o app do banco mostra o nome cadastrado na chave.',
      },
      {
        question: 'A ferramenta confere se a chave existe?',
        answer: 'Não. Ela confere só o formato, como os dígitos do CPF. Uma chave escrita certa, mas de outra pessoa, gera um código que paga essa outra pessoa. Por isso, teste antes de divulgar.',
      },
      LOCAL_UTILITY_FAQ,
    ],
    related: ['utilitarios/qr-code', 'utilitarios/leitor-qr-code', 'links/link-whatsapp'],
  },
  'utilitarios/sorteio-nomes': {
    intro: [
      'Cole a lista de participantes e sorteie um ou mais ganhadores. Útil para sala de aula, equipes, brindes e para definir a ordem de apresentação.',
      'Todos têm a mesma chance, e cada participante só pode sair uma vez por sorteio. Nomes repetidos contam uma vez só, mesmo com diferença de acento ou maiúscula; desmarque a opção se cada repetição valer uma chance.',
    ],
    steps: ['Cole os nomes, um por linha.', 'Escolha quantos quer sortear.', 'Clique em sortear e copie ou compartilhe o resultado.'],
    faq: [
      {
        question: 'O sorteio é justo?',
        answer: 'Sim. A escolha usa o gerador de números aleatórios seguro do próprio navegador, com a mesma chance para cada participante da lista.',
      },
      {
        question: 'Posso provar o resultado para os participantes?',
        answer: 'A ferramenta não gera comprovante. Para dar transparência, grave a tela mostrando a lista e o sorteio.',
      },
      {
        question: 'Serve para promoção de empresa?',
        answer: 'Ela faz só o sorteio. Promoção comercial com prêmio pode precisar de autorização do governo; consulte as regras antes de divulgar.',
      },
      LOCAL_UTILITY_FAQ,
    ],
    related: ['utilitarios/numeros-aleatorios', 'utilitarios/contador-caracteres', 'utilitarios/gerador-senha'],
  },
  'utilitarios/contador-caracteres': {
    intro: [
      'Conte caracteres, palavras, frases, parágrafos e linhas de um texto enquanto digita. Útil para redação, trabalho com limite de tamanho, anúncio e publicação em rede social.',
      'A ferramenta mostra o total de caracteres com e sem espaços, e o tempo de leitura estimado a 200 palavras por minuto.',
    ],
    steps: ['Digite ou cole o texto.', 'Veja os números mudarem na hora.', 'Ajuste o texto até chegar no tamanho que precisa.'],
    faq: [
      {
        question: 'Espaços e quebras de linha contam como caractere?',
        answer: 'Espaços contam no total e ficam de fora em "Sem espaços". Quebras de linha não contam em nenhum dos dois.',
      },
      {
        question: 'Por que o número é diferente em outro programa?',
        answer: 'Cada programa tem suas regras. Aqui, um emoji vale 1 caractere, e uma palavra com hífen, como guarda-chuva, vale 1 palavra. Algumas redes contam emoji como 2.',
      },
      {
        question: 'Como as frases são contadas?',
        answer: 'Pelos pontos finais, de exclamação e de interrogação, e pelas quebras de linha. Abreviações como "Dr. Silva" podem contar uma frase a mais.',
      },
      LOCAL_UTILITY_FAQ,
    ],
    related: ['dev-tools/case-converter', 'dev-tools/diff-texto', 'utilitarios/lorem-ipsum'],
  },
  'imagens/foto-3x4': {
    intro: [
      'Recorte sua foto no tamanho 3x4 e monte uma folha com várias cópias, pronta para imprimir em papel de foto 10x15 ou em A4. Também faz 5x7 e o tamanho do visto americano.',
      'A folha sai em 300 pontos por polegada, com linhas finas em volta de cada foto para ajudar no corte.',
    ],
    steps: [
      'Escolha a foto, o tamanho e o papel.',
      'Ajuste a aproximação e a posição do rosto na prévia.',
      'Monte a folha, baixe em JPG ou PDF e imprima em 100%.',
    ],
    faq: [
      {
        question: 'Quantas fotos 3x4 cabem na folha?',
        answer: 'Oito no papel 10x15 e 36 no A4.',
      },
      {
        question: 'As fotos saíram menores que 3x4. O que houve?',
        answer: 'A impressora provavelmente ajustou a folha à página. Escolha a opção tamanho real ou 100% e imprima de novo.',
      },
      {
        question: 'A ferramenta troca o fundo para branco?',
        answer: 'Não. Tire a foto em uma parede clara, ou use antes a ferramenta Remover fundo de imagem: as áreas transparentes saem brancas aqui.',
      },
      {
        question: 'A foto vai ser aceita no meu documento?',
        answer: 'Depende de cada órgão, que define fundo, data e enquadramento. A ferramenta só cuida do tamanho.',
      },
      LOCAL_IMAGE_FAQ,
    ],
    related: ['imagens/remover-fundo', 'imagens/cortar-imagem', 'imagens/remover-dados-ocultos'],
  },
  'imagens/remover-dados-ocultos': {
    intro: [
      'Fotos de celular costumam guardar, dentro do arquivo, o lugar exato onde foram tiradas, o modelo do aparelho e a data. Esta ferramenta mostra o que encontrou e gera uma cópia sem esses dados.',
      'Só os dados ocultos são retirados. A imagem não é comprimida de novo, então não perde qualidade.',
    ],
    steps: [
      'Escolha uma foto JPG, PNG ou WebP.',
      'Veja se havia localização, aparelho e data.',
      'Baixe a foto limpa e compartilhe essa cópia.',
    ],
    faq: [
      {
        question: 'O que é removido?',
        answer: 'Os blocos de Exif, GPS, XMP, IPTC, comentários e miniaturas. Ficam só o perfil de cor e a orientação, para a foto não mudar de cor nem aparecer deitada.',
      },
      {
        question: 'Funciona com foto do iPhone?',
        answer: 'Com as fotos em JPG, sim. As fotos em HEIC precisam ser convertidas para JPG antes, na ferramenta HEIC para JPEG.',
      },
      {
        question: 'A foto original é alterada?',
        answer: 'Não. A original continua no seu aparelho com os dados. Compartilhe a cópia baixada.',
      },
      {
        question: 'Isso esconde placas e rostos?',
        answer: 'Não. A ferramenta não muda nada do que aparece na imagem.',
      },
      LOCAL_IMAGE_FAQ,
    ],
    related: ['imagens/converter-comprimir-imagem', 'imagens/heic-para-imagem', 'imagens/foto-3x4'],
  },
  'imagens/figurinha-whatsapp': {
    intro: [
      'Transforme uma foto ou desenho em um arquivo de figurinha: WebP de 512 por 512 pixels e até 100 KB, que é o limite do WhatsApp para figurinha parada.',
      'Você escolhe entre mostrar a imagem inteira, com o resto transparente, ou preencher o quadrado.',
    ],
    steps: [
      'Se quiser só a pessoa ou o objeto, remova o fundo antes e baixe em PNG.',
      'Escolha a imagem e o enquadramento.',
      'Crie, confira a prévia e baixe a figurinha.',
    ],
    faq: [
      {
        question: 'Como coloco a figurinha no WhatsApp?',
        answer: 'Importe o arquivo em um aplicativo de figurinhas, que monta o pacote e adiciona ao WhatsApp. O próprio WhatsApp também tem a opção de criar figurinha a partir de uma imagem da galeria.',
      },
      {
        question: 'Dá para fazer figurinha animada ou com som?',
        answer: 'Esta ferramenta cria só figurinhas paradas. Para juntar imagem e áudio, use a ferramenta Figurinha com som.',
      },
      {
        question: 'Por que meu navegador diz que não cria WebP?',
        answer: 'O Safari não grava imagens nesse formato. Use Chrome, Edge ou Firefox no computador ou no Android.',
      },
      LOCAL_IMAGE_FAQ,
    ],
    related: ['audio-video/figurinha-com-som', 'imagens/remover-fundo', 'imagens/cortar-imagem'],
  },
  'pdf/assinar': {
    intro: [
      'Desenhe sua assinatura com o dedo ou o mouse e coloque em qualquer página do PDF. Nem o documento nem a assinatura saem do seu aparelho.',
      'O resultado é a imagem da sua assinatura sobre a página, como em um papel assinado e escaneado.',
    ],
    steps: [
      'Escolha o PDF e desenhe a assinatura.',
      'Escolha a página, toque no lugar certo e ajuste o tamanho.',
      'Clique em assinar e baixar, e confira o arquivo.',
    ],
    faq: [
      {
        question: 'Tem o mesmo valor de uma assinatura digital?',
        answer: 'Não é uma assinatura digital com certificado, como a do gov.br ou a ICP-Brasil. Se quem recebe exigir uma dessas, use o serviço oficial.',
      },
      {
        question: 'Posso assinar em mais de uma página?',
        answer: 'Uma por vez. Para assinar outra página, abra o arquivo já assinado e repita.',
      },
      {
        question: 'Meu PDF tem senha. E agora?',
        answer: 'Remova a proteção antes, na ferramenta Desbloquear PDF. Você precisa saber a senha.',
      },
      {
        question: 'E se o PDF já tiver uma assinatura digital?',
        answer: 'Não use esta ferramenta nele: qualquer mudança no arquivo invalida a assinatura digital que já existe.',
      },
      {
        question: 'Meu documento é enviado para algum servidor?',
        answer: 'Não. Tudo acontece no seu navegador.',
      },
    ],
    related: ['pdf/desbloquear', 'pdf/juntar', 'pdf/proteger'],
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
  'utilitarios/recibo': {
    intro: [
      'Preencha quem pagou, quem recebeu e o motivo, e baixe um recibo em PDF pronto para imprimir e assinar. O valor por extenso é escrito automaticamente.',
      'Serve para serviços, aluguel, venda de usados e outros pagamentos entre pessoas.',
    ],
    steps: [
      'Digite o valor, a data, quem pagou e a que se refere.',
      'Informe quem recebeu e, se quiser, os documentos e a forma de pagamento.',
      'Gere, confira o texto, baixe o PDF e assine.',
    ],
    faq: [
      {
        question: 'O recibo substitui a nota fiscal?',
        answer: 'Não. Ele comprova que o pagamento foi feito, mas não substitui a nota fiscal quando ela é obrigatória.',
      },
      {
        question: 'Preciso preencher CPF ou CNPJ?',
        answer: 'É opcional. Se preencher, a ferramenta confere se os dígitos são válidos, mas não consulta de quem é o documento.',
      },
      {
        question: 'Como assino sem imprimir?',
        answer: 'Baixe o recibo e abra na ferramenta Assinar PDF.',
      },
      LOCAL_UTILITY_FAQ,
    ],
    related: ['pdf/assinar', 'utilitarios/gerador-pix', 'utilitarios/numero-por-extenso'],
  },
  'audio-video/figurinha-com-som': {
    intro: [
      'Junte uma imagem e um trecho de áudio em um vídeo quadrado de até 10 segundos. Depois, use esse vídeo na opção de criar figurinha do WhatsApp.',
      'O WhatsApp ainda está liberando as figurinhas com som aos poucos. Se a opção de som não aparecer no seu aplicativo, o vídeo funciona normalmente, mas a figurinha pode sair sem áudio.',
    ],
    steps: [
      'Escolha a imagem e o áudio, e diga em que segundo o trecho começa.',
      'Escolha a duração, crie o vídeo e confira a prévia com som.',
      'Baixe e selecione o vídeo no WhatsApp, em figurinhas, na opção Criar.',
    ],
    faq: [
      {
        question: 'Por que o resultado é um vídeo, e não a figurinha pronta?',
        answer: 'O WhatsApp não divulgou o formato da figurinha com som. O caminho que funciona hoje é criar dentro do próprio aplicativo, a partir de um vídeo.',
      },
      {
        question: 'Não encontrei a opção de som no WhatsApp. O que faço?',
        answer: 'O recurso ainda não chegou para todo mundo. Atualize o aplicativo e tente de novo mais para a frente. O site não consegue liberar a função.',
      },
      {
        question: 'Quais áudios posso usar?',
        answer: 'MP3, WAV, OGG e FLAC, até 50 MB. Áudio recebido no WhatsApp costuma ser OGG. O M4A, do gravador do iPhone, não é aceito.',
      },
      {
        question: 'E se o áudio for mais curto que a duração escolhida?',
        answer: 'O vídeo termina junto com o áudio.',
      },
      PRIVACY_FAQ,
    ],
    related: ['imagens/figurinha-whatsapp', 'audio-video/cortar-media', 'audio-video/extrair-audio'],
  },
};

export function getToolSeoContent(categoryId: string, toolId: string): ToolSeoContent | undefined {
  return TOOL_SEO_CONTENT[`${categoryId}/${toolId}`];
}
