/** Palavras-chave de busca por ferramenta (ADR-081) — sinônimos e termos
 * que o usuário digita mas que não aparecem no nome/subtítulo ("tirar o
 * fundo", "foto", "mp3", "boleto"). Chave = "categoriaId/ferramentaId",
 * mesmo formato de favoritos/histórico e de `toolTranslations.ts`.
 *
 * Valem nos dois idiomas (PT/EN): são só sinônimos extras, então um
 * brasileiro com o site em EN digitando "comprimir" ainda acha a
 * ferramenta. Por isso a lista mistura alguns termos em inglês.
 *
 * Regra: só termos que a ferramenta de fato atende. Nomes de plataformas de
 * vídeo (YouTube etc.) ficam de fora de propósito — o YouTube bloqueia o
 * servidor (ver memória do baixador / ADR-071) e a busca não deve prometer
 * algo que a ferramenta recusa.
 *
 * `toolKeywords.spec.ts` garante que toda chave aponta pra uma ferramenta
 * que existe — renomear um id sem atualizar aqui quebra o teste. */
export const TOOL_KEYWORDS: Record<string, string[]> = {
  // Links
  'links/encurtar': ['encurtador', 'url curta', 'link curto', 'diminuir link', 'short link', 'shortener'],
  'links/link-whatsapp': ['whatsapp', 'whats', 'zap', 'wa.me', 'link do zap', 'chamar no whatsapp', 'mensagem pronta', 'sem salvar contato'],

  // Imagens
  'imagens/ocr': ['extrair texto', 'copiar texto da foto', 'ler texto', 'foto', 'print', 'screenshot', 'digitalizar', 'scanner', 'image to text'],
  'imagens/heic-para-imagem': ['iphone', 'foto', 'converter foto', 'apple', 'heif', 'jpg'],
  'imagens/redimensionar-imagem': ['foto menor', 'diminuir', 'aumentar', 'menor', 'maior', 'tamanho', 'pixels', 'resolucao', 'foto', 'resize'],
  'imagens/girar-espelhar-imagem': ['rotacionar', 'inverter', 'virar', 'foto', 'rotate', 'flip'],
  'imagens/cortar-imagem': ['recortar', 'crop', 'foto', 'enquadrar'],
  'imagens/marca-dagua-imagem': ['logo', 'assinatura', 'proteger foto', 'watermark', 'foto'],
  'imagens/paleta-de-cores': ['cores da foto', 'extrair cores', 'cores', 'hex', 'color picker'],
  'imagens/remover-fundo': ['tirar fundo', 'apagar fundo', 'fundo transparente', 'png transparente', 'recortar pessoa', 'foto', 'background remover'],
  'imagens/converter-comprimir-imagem': ['foto menor', 'diminuir tamanho', 'reduzir', 'otimizar', 'jpg', 'jpeg', 'png', 'webp', 'foto', 'menor', 'mais leve', 'pesada', 'compress image'],

  // PDF
  'pdf/juntar': ['unir', 'mesclar', 'combinar', 'merge'],
  'pdf/paginas': ['extrair paginas', 'remover paginas', 'apagar paginas', 'excluir paginas'],
  'pdf/separar': ['dividir', 'split', 'quebrar'],
  'pdf/word-para-pdf': ['docx', 'doc', 'odt', 'documento', 'word para pdf', 'converter word', 'salvar como pdf', 'libreoffice', 'curriculo', 'trabalho', 'converter pdf', 'word to pdf'],
  'pdf/excel-para-pdf': ['xlsx', 'xls', 'ods', 'planilha', 'planilha para pdf', 'excel para pdf', 'converter excel', 'converter planilha', 'salvar como pdf', 'libreoffice calc', 'excel to pdf'],
  'pdf/powerpoint-para-pdf': ['pptx', 'ppt', 'odp', 'apresentacao', 'slides', 'slide', 'powerpoint para pdf', 'ppt para pdf', 'converter powerpoint', 'converter slides', 'salvar como pdf', 'libreoffice impress', 'powerpoint to pdf'],
  'pdf/imagem-para-pdf': ['foto para pdf', 'jpg para pdf', 'png para pdf', 'converter pdf', 'digitalizar'],
  'pdf/pdf-para-word': ['docx', 'word', 'editar pdf', 'pdf para word', 'pdf para docx', 'converter pdf', 'pdf editavel', 'escaneado', 'ocr', 'pdf to word'],
  'pdf/pdf-para-imagem': ['pdf para jpg', 'pdf para png', 'converter pdf', 'foto'],
  'pdf/comprimir': ['diminuir', 'diminuir tamanho', 'reduzir tamanho', 'menor', 'mais leve', 'pesado', 'compactar', 'otimizar', 'compress'],
  'pdf/marca-dagua': ['logo', 'carimbo', 'confidencial', 'watermark'],
  'pdf/numeracao': ['numerar', 'numero de pagina', 'paginacao'],
  'pdf/girar': ['rotacionar', 'virar', 'rotate'],
  'pdf/proteger': ['senha', 'bloquear', 'criptografar', 'password'],
  'pdf/desbloquear': ['remover senha', 'tirar senha', 'senha', 'unlock'],

  // Áudio e vídeo
  'audio-video/extrair-audio': ['mp3', 'musica', 'som do video', 'tirar audio', 'video para mp3'],
  'audio-video/converter-video': ['mp4', 'mov', 'avi', 'mkv', 'webm', 'formato de video'],
  'audio-video/converter-audio': ['mp3', 'wav', 'ogg', 'm4a', 'flac', 'musica', 'formato de audio'],
  'audio-video/video-para-gif': ['animacao', 'meme', 'gif animado'],
  'audio-video/cortar-media': ['recortar', 'aparar', 'trecho', 'trim', 'mp3', 'mp4', 'musica'],
  'audio-video/juntar-media': ['unir', 'mesclar', 'emendar', 'merge', 'mp3', 'mp4'],
  'audio-video/remover-audio': ['tirar som', 'mutar', 'sem som', 'silenciar', 'mute'],
  'audio-video/velocidade-media': ['acelerar', 'desacelerar', 'camera lenta', 'slow motion', 'rapido', 'lento'],
  'audio-video/extrair-frame': ['print do video', 'captura', 'screenshot', 'imagem do video', 'foto'],
  'audio-video/transcrever': ['audio para texto', 'voz para texto', 'fala', 'mensagem de voz', 'gravacao', 'reuniao', 'transcricao', 'speech to text'],
  'audio-video/gerar-legenda': ['srt', 'legendar', 'closed caption', 'subtitle'],
  'audio-video/normalizar-audio': ['aumentar volume', 'volume baixo', 'equalizar', 'som alto', 'loudness'],
  'audio-video/baixar-por-link': ['download', 'baixar', 'salvar video', 'mp4', 'mp3', 'url', 'downloader'],

  // Dev Tools
  'dev-tools/consulta-dns': ['nslookup', 'dig', 'mx', 'cname', 'txt', 'spf', 'dmarc', 'nameserver', 'registros dns'],
  'dev-tools/dados-dominio': ['whois', 'rdap', 'registro br', 'dominio livre', 'vencimento', 'site', 'domain'],
  'dev-tools/pacote-npm': ['node', 'javascript', 'biblioteca', 'vulnerabilidade', 'dependencia', 'library', 'cve'],
  'dev-tools/perfil-github': ['git', 'repositorio', 'programador', 'codigo', 'open source', 'repository'],
  'dev-tools/json-formatter': ['validar json', 'indentar', 'identar', 'beautify', 'minificar', 'pretty print'],
  'dev-tools/json-csv': ['planilha', 'excel', 'tabela', 'converter json'],
  'dev-tools/json-typescript': ['ts', 'interface', 'gerar tipos', 'tipos', 'types', 'tipagem', 'converter json', 'json to typescript'],
  'dev-tools/yaml-json': ['yml', 'converter yaml', 'docker compose', 'kubernetes'],
  'dev-tools/base64': ['codificar', 'decodificar', 'encode', 'decode'],
  'dev-tools/url-encode': ['percent encoding', 'encodeuricomponent', 'query string', 'escape'],
  'dev-tools/jwt-decoder': ['token', 'bearer', 'decodificar token', 'payload'],
  'dev-tools/uuid-generator': ['guid', 'id unico', 'identificador'],
  'dev-tools/hash-generator': ['md5', 'sha1', 'sha256', 'sha512', 'checksum', 'criptografia'],
  'dev-tools/regex-tester': ['expressao regular', 'regexp', 'padrao'],
  'dev-tools/timestamp-converter': ['unix', 'epoch', 'data', 'hora', 'iso 8601'],
  'dev-tools/color-converter': ['hex', 'rgb', 'hsl', 'cor', 'cores'],
  'dev-tools/case-converter': ['maiusculas', 'minusculas', 'camelcase', 'snake case', 'kebab case', 'caixa alta', 'texto'],
  'dev-tools/cron-to-text': ['crontab', 'agendamento', 'cron expression'],
  'dev-tools/diff-texto': ['comparar texto', 'diferenca', 'comparar arquivos', 'compare'],
  'dev-tools/html-formatter': ['indentar', 'beautify', 'minificar'],
  'dev-tools/css-formatter': ['indentar', 'beautify', 'minificar'],
  'dev-tools/js-formatter': ['js', 'indentar', 'beautify', 'minificar', 'typescript'],
  'dev-tools/sql-formatter': ['query', 'consulta', 'indentar', 'banco de dados'],
  'dev-tools/markdown-to-html': ['md', 'readme', 'converter markdown'],

  // Matemática e Finanças
  'matematica-financas/porcentagem': ['percentual', 'quanto e', 'aumento', 'reducao', '%'],
  'matematica-financas/regra-de-tres': ['proporcao', 'regra de 3'],
  'matematica-financas/media': ['nota', 'notas', 'media ponderada', 'escola', 'faculdade'],
  'matematica-financas/calculadora-cientifica': ['calculadora', 'raiz', 'potencia', 'seno', 'logaritmo', 'conta'],
  'matematica-financas/desconto': ['promocao', 'preco', 'liquidacao', 'black friday', 'off'],
  'matematica-financas/margem-markup': ['lucro', 'preco de venda', 'precificacao', 'custo', 'vendas'],
  'matematica-financas/juros-simples': ['juros', 'rendimento', 'emprestimo'],
  'matematica-financas/juros-compostos': ['juros', 'aporte', 'deposito mensal', 'guardar', 'investimento', 'rendimento', 'poupanca', 'aplicacao'],
  'matematica-financas/financiamento': ['parcela', 'prestacao', 'emprestimo', 'carro', 'casa', 'price', 'sac', 'amortizacao'],
  'matematica-financas/alcool-gasolina': ['etanol', 'combustivel', 'posto', 'abastecer', 'carro', 'flex', 'km por litro', 'consumo', 'fuel'],

  // Produtividade
  'produtividade/pomodoro': ['foco', 'estudar', 'timer', 'temporizador', 'concentracao'],
  'produtividade/cronometro': ['timer', 'tempo', 'marcar tempo', 'stopwatch', 'voltas'],
  'produtividade/contagem-regressiva': ['timer', 'temporizador', 'quanto falta', 'countdown', 'alarme', 'minutos'],
  'produtividade/diferenca-datas': ['quantos dias', 'entre datas', 'intervalo', 'prazo'],
  'produtividade/calculadora-idade': ['aniversario', 'quantos anos', 'nascimento', 'idade'],
  'produtividade/dias-uteis': ['prazo', 'expediente', 'trabalho', 'feriados'],
  'produtividade/calendario': ['mes', 'ano', 'datas'],
  'produtividade/conversor-unidades': ['metros', 'quilos', 'km', 'milhas', 'celsius', 'fahrenheit', 'litros', 'medidas', 'temperatura', 'peso'],

  // Utilitários
  'utilitarios/validar-cpf-cnpj': ['documento', 'verificar cpf', 'cpf valido', 'receita'],
  'utilitarios/numero-por-extenso': ['cheque', 'valor por extenso', 'escrever numero', 'reais por extenso'],
  'utilitarios/validar-email': ['verificar email', 'email valido', 'e-mail'],
  'utilitarios/codigo-de-barras': ['barcode', 'ean', 'etiqueta', 'produto'],
  'utilitarios/qr-code': ['qr', 'qrcode', 'criar qr', 'gerar qr', 'wifi', 'link'],
  'utilitarios/leitor-qr-code': ['qr', 'qrcode', 'ler qr', 'escanear', 'scanner', 'scan', 'camera', 'decodificar', 'print', 'wifi', 'qr reader', 'ler codigo de barras', 'leitor de codigo de barras', 'boleto', 'linha digitavel', 'ler boleto', 'ean', 'barcode reader'],
  'utilitarios/gerador-senha': ['senha forte', 'password', 'senha segura', 'aleatoria'],
  'utilitarios/lorem-ipsum': ['texto de exemplo', 'placeholder', 'texto falso', 'dummy text'],
  'utilitarios/numeros-aleatorios': ['sorteio', 'sortear', 'random', 'dado', 'loteria', 'mega sena'],
  'utilitarios/gerador-pix': ['pix', 'copia e cola', 'qr code pix', 'cobrar', 'cobranca', 'receber', 'pagamento', 'chave pix', 'payment'],
  'utilitarios/sorteio-nomes': ['sortear', 'sorteador', 'rifa', 'ganhador', 'vencedor', 'participantes', 'lista de nomes', 'raffle'],
  'utilitarios/contador-caracteres': ['contar palavras', 'contar letras', 'letras', 'palavras', 'redacao', 'tamanho do texto', 'word count', 'tempo de leitura'],
  'utilitarios/paleta-de-cores-gerador': ['cores', 'combinacao de cores', 'design', 'palette'],
  'utilitarios/gradiente-css': ['degrade', 'cores', 'background', 'gradient'],
  'utilitarios/consultar-ddd': ['ddd', 'telefone', 'celular', 'codigo de area', 'ligacao', 'operadora', 'phone', 'area code'],
  'utilitarios/popularidade-nomes': ['nome', 'nomes', 'bebe', 'censo', 'ibge', 'xara', 'quantas pessoas', 'mais comuns', 'baby names'],
  'utilitarios/dicionario-ingles': ['ingles', 'traducao', 'significado', 'palavra', 'sinonimo', 'pronuncia', 'vocabulario', 'dictionary'],
  'utilitarios/neste-dia': ['historia', 'hoje', 'aniversario', 'nasceu', 'efemerides', 'data', 'aconteceu', 'curiosidade', 'on this day'],
  'utilitarios/codigos-bancos': ['banco', 'bancos', 'codigo', 'numero do banco', 'ispb', 'ted', 'doc', 'boleto', 'nubank', 'bank'],
  'utilitarios/historico-cambio': ['dolar', 'euro', 'libra', 'cambio', 'grafico', 'historico', 'moeda', 'exchange'],
  'utilitarios/consulta-nutricional': ['calorias', 'alimento', 'comida', 'nutricao', 'acucar', 'sodio', 'dieta', 'rotulo', 'food'],
  'utilitarios/deputados-federais': ['politico', 'politica', 'camara', 'congresso', 'cota parlamentar', 'votacao', 'transparencia', 'congressman'],
  'utilitarios/senadores': ['politico', 'politica', 'senado', 'congresso', 'ceaps', 'votacao', 'transparencia'],
  'utilitarios/consultar-cep': ['endereco', 'correios', 'rua', 'logradouro', 'buscar cep'],
  'utilitarios/consultar-cnpj': ['empresa', 'razao social', 'receita federal', 'buscar cnpj'],
  'utilitarios/loterias': ['loteria', 'mega sena', 'megasena', 'mega da virada', 'lotofacil', 'quina', 'lotomania', 'timemania', 'dupla sena', 'dia de sorte', 'mais milionaria', 'conferir aposta', 'caixa', 'sorteio', 'lottery'],
  'utilitarios/senha-vazada': ['vazamento', 'vazou', 'senha vazada', 'hacker', 'have i been pwned', 'seguranca', 'password leak', 'breach'],
  'matematica-financas/taxas-do-dia': ['selic', 'cdi', 'poupanca', 'dolar', 'ptax', 'ipca', 'inflacao', 'focus', 'copom', 'banco central', 'taxa'],
  'matematica-financas/poupanca-ou-cdb': ['poupanca', 'cdb', 'cdi', 'rendimento', 'render', 'investir', 'renda fixa', 'imposto de renda', 'guardar dinheiro'],
  'matematica-financas/correcao-inflacao': ['inflacao', 'ipca', 'igpm', 'igp-m', 'correcao monetaria', 'atualizar valor', 'reajuste', 'aluguel', 'quanto vale hoje', 'inflation'],
  'utilitarios/feriados': ['feriado', 'folga', 'calendario', 'dias de folga'],
  'utilitarios/tabela-fipe': ['carro', 'moto', 'veiculo', 'preco do carro', 'caminhao', 'carro usado', 'quanto vale', 'valor do carro'],
  'utilitarios/conversor-moedas': ['dolar', 'euro', 'cambio', 'cotacao', 'real', 'currency'],
  'utilitarios/localizador-ip': ['meu ip', 'endereco ip', 'geolocalizacao', 'ip'],
  'utilitarios/gerador-pessoas': ['dados falsos', 'dados de teste', 'cpf de teste', 'fake', 'mock'],

  // Geografia
  'geografia/mapa-do-brasil': ['mapa', 'estados', 'capitais', 'cidades', 'municipios', 'populacao', 'ibge', 'area', 'pib', 'regioes', 'map'],
  'geografia/quiz-estados': ['quiz', 'jogo', 'adivinhar', 'contorno', 'estados brasileiros', 'mapa', 'escola', 'game'],
  'geografia/paises': ['pais', 'capital', 'bandeira', 'moeda', 'idioma', 'populacao', 'pib', 'mundo', 'continente', 'country'],
  'geografia/quiz-bandeiras': ['quiz', 'jogo', 'bandeira', 'bandeiras do mundo', 'adivinhar', 'paises', 'flags', 'game'],
  'geografia/quiz-capitais': ['quiz', 'jogo', 'capital', 'capitais', 'paises', 'estados', 'escola', 'game'],
  'geografia/previsao-do-tempo': ['previsao', 'tempo', 'clima', 'chuva', 'temperatura', 'vai chover', 'uv', 'umidade', 'vento', 'weather'],
  'geografia/qualidade-do-ar': ['ar', 'poluicao', 'poluentes', 'fumaca', 'queimada', 'pm2.5', 'ozonio', 'aqi', 'respirar', 'air'],
  'geografia/fases-da-lua': ['lua', 'lua cheia', 'lua nova', 'minguante', 'crescente', 'pesca', 'calendario lunar', 'moon'],
  'geografia/fusos-horarios': ['fuso', 'horario', 'hora mundial', 'relogio', 'diferenca de horas', 'utc', 'gmt', 'reuniao', 'time zone'],
  'geografia/coordenadas': ['coordenadas', 'latitude', 'longitude', 'utm', 'gps', 'graus', 'gms', 'mapa', 'coordinates'],
  'geografia/comparador': ['comparar', 'paises', 'estados', 'cidades', 'populacao', 'area', 'densidade', 'pib', 'versus', 'compare'],
  'geografia/raio-x-municipio': ['cidade', 'municipio', 'ibge', 'codigo ibge', 'populacao', 'pib per capita', 'ideb', 'saneamento', 'salario', 'gentilico', 'city'],
  'geografia/distancia-viagem': ['distancia', 'viagem', 'km', 'quilometros', 'combustivel', 'gasolina', 'pedagio', 'carona', 'rachar', 'trip', 'fuel'],
  'geografia/perto-de-mim': ['perto', 'proximo', 'localizacao', 'turismo', 'pontos turisticos', 'wikipedia', 'passeio', 'nearby'],
  'geografia/nascer-por-do-sol': ['sol', 'amanhecer', 'anoitecer', 'por do sol', 'nascer do sol', 'crepusculo', 'solsticio', 'sunrise', 'sunset'],
  'geografia/asteroides': ['asteroide', 'meteoro', 'cometa', 'nasa', 'espaco', 'astronomia', 'asteroid'],
  'geografia/energia-solar': ['placa solar', 'painel solar', 'fotovoltaica', 'conta de luz', 'kwh', 'sol', 'telhado', 'solar panel'],
  'geografia/terremotos': ['terremoto', 'tremor', 'sismo', 'abalo', 'magnitude', 'richter', 'usgs', 'earthquake'],
  'geografia/estacao-espacial': ['iss', 'estacao espacial', 'nasa', 'satelite', 'espaco', 'orbita', 'space station'],

  // Investidor
  'investidor/visao-geral': ['bolsa', 'b3', 'acoes', 'investimentos', 'mercado'],
  'investidor/cotacao-b3': ['bolsa', 'acao', 'fii', 'ticker', 'preco da acao', 'petr4', 'ibovespa'],
  'investidor/comparador-b3': ['bolsa', 'comparar acoes', 'fii', 'versus'],
  'investidor/ranking-b3': ['bolsa', 'maiores altas', 'maiores baixas', 'ibovespa', 'hoje'],
  'imagens/foto-3x4': ['3x4', '3 x 4', 'foto documento', 'foto para documento', 'passaporte', 'visto', '5x7', 'curriculo', 'id photo'],
  'imagens/remover-dados-ocultos': ['exif', 'metadados', 'gps', 'localizacao da foto', 'privacidade', 'metadata'],
  'imagens/figurinha-whatsapp': ['figurinha', 'sticker', 'stickers', 'criar figurinha', 'whatsapp', 'zap'],
  'pdf/assinar': ['assinatura', 'assinar documento', 'assinar contrato', 'rubrica', 'signature', 'sign'],
  'matematica-financas/dividir-conta': ['rachar', 'rachar conta', 'bar', 'restaurante', 'churrasco', 'gorjeta', '10%', 'garcom', 'split bill'],
  'utilitarios/recibo': ['recibo', 'comprovante', 'recibo de pagamento', 'recibo de aluguel', 'autonomo', 'receipt'],
  'audio-video/figurinha-com-som': ['figurinha com audio', 'figurinha sonora', 'sticker com som', 'figurinha falante', 'whatsapp', 'sound sticker'],
};
