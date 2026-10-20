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
};

export function getToolSeoContent(categoryId: string, toolId: string): ToolSeoContent | undefined {
  return TOOL_SEO_CONTENT[`${categoryId}/${toolId}`];
}
