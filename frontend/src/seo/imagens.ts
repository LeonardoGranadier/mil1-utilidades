import { PRIVACY_FAQ, LOCAL_IMAGE_FAQ, IMAGE_METADATA_FAQ, type ToolSeoContent } from './shared';

export const CONTENT: Record<string, ToolSeoContent> = {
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
};
