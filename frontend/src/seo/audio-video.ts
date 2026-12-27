import { PRIVACY_FAQ, TRANSCRIPTION_PRIVACY_FAQ, type ToolSeoContent } from './shared';

export const CONTENT: Record<string, ToolSeoContent> = {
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
