import { PRIVACY_FAQ, PASSWORD_FAQ, type ToolSeoContent } from './shared';

export const CONTENT: Record<string, ToolSeoContent> = {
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
};
