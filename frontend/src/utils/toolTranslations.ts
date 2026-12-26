import type { Language } from './i18n';

export interface ToolTranslation {
  label: string;
  subtitle: string;
}

/** Traduções EN do nome/subtítulo das ~90 ferramentas (ADR-067) — chave no
 * formato `categoriaId/ferramentaId`, o mesmo já usado por favoritos/
 * histórico (ADR-039) e pelo roteamento (`toolPath`, ADR-065). PT nunca
 * aparece aqui: o texto de `tools.ts` já É o PT, fonte única de verdade —
 * só guardamos o que falta (EN).
 *
 * Cobre só o que aparece *fora* de cada ferramenta (menu, busca, diretório
 * da home, favoritos, histórico) — o texto de dentro do formulário de cada
 * ferramenta (labels de campo, botões, resultado) é tradução à parte,
 * ainda não feita aqui (ver ADR-067, "Fora de escopo"). Uma ferramenta sem
 * entrada aqui cai no fallback (texto original de `tools.ts`, sempre em
 * PT) mesmo com o site em EN — não deveria acontecer, as 90 estão listadas
 * abaixo, mas existe como rede de segurança caso uma ferramenta nova seja
 * adicionada a `tools.ts` sem entrada correspondente aqui ainda. */
export const TOOL_TRANSLATIONS: Record<string, ToolTranslation> = {
  // Links
  'links/encurtar': { label: 'Shorten link', subtitle: 'Create a short, easy-to-share link.' },
  'links/link-whatsapp': {
    label: 'WhatsApp link',
    subtitle: 'Create a link that opens the chat directly, with a pre-filled message.',
  },

  // Imagens
  'imagens/ocr': { label: 'Image to text (OCR)', subtitle: 'Extract text from an image automatically.' },
  'imagens/heic-para-imagem': { label: 'HEIC → JPEG/PNG', subtitle: 'Convert iPhone photos (HEIC) to JPEG or PNG.' },
  'imagens/redimensionar-imagem': { label: 'Resize image', subtitle: "Change an image's width and height." },
  'imagens/girar-espelhar-imagem': { label: 'Rotate/flip image', subtitle: 'Rotate or flip an image.' },
  'imagens/cortar-imagem': { label: 'Crop image', subtitle: 'Crop a specific area of an image.' },
  'imagens/marca-dagua-imagem': { label: 'Image watermark', subtitle: 'Add a text watermark to an image.' },
  'imagens/paleta-de-cores': { label: 'Color palette', subtitle: 'Extract the dominant colors from an image.' },
  'imagens/remover-fundo': {
    label: 'Remove image background',
    subtitle: 'Remove the background from a portrait photo, right in your browser.',
  },
  'imagens/converter-comprimir-imagem': {
    label: 'Convert/compress image',
    subtitle: 'Change the format (JPEG/PNG/WebP) and reduce the file size.',
  },

  // PDF
  'pdf/juntar': { label: 'Merge PDFs', subtitle: 'Combine several PDFs into a single file.' },
  'pdf/paginas': { label: 'Select pages', subtitle: 'Create a new PDF with only the chosen pages.' },
  'pdf/separar': { label: 'Split PDF', subtitle: 'Split a PDF into several smaller files.' },
  'pdf/imagem-para-pdf': { label: 'Image → PDF', subtitle: 'Turn a JPEG or PNG image into a PDF.' },
  'pdf/pdf-para-word': { label: 'PDF → Word', subtitle: 'Turn a PDF into a Word document (.docx) you can edit.' },
  'pdf/pdf-para-imagem': { label: 'PDF → Image', subtitle: 'Convert a PDF page into an image.' },
  'pdf/comprimir': { label: 'Compress PDF', subtitle: 'Reduce the PDF file size.' },
  'pdf/word-para-pdf': { label: 'Word → PDF', subtitle: 'Convert a Word document (.docx, .doc) or .odt to PDF.' },
  'pdf/excel-para-pdf': { label: 'Excel → PDF', subtitle: 'Convert an Excel spreadsheet (.xlsx, .xls) or .ods to PDF.' },
  'pdf/powerpoint-para-pdf': { label: 'PowerPoint → PDF', subtitle: 'Convert a PowerPoint presentation (.pptx, .ppt) or .odp to PDF.' },
  'pdf/marca-dagua': { label: 'Watermark', subtitle: 'Add a text watermark to every page.' },
  'pdf/numeracao': { label: 'Page numbering', subtitle: "Automatically number the PDF's pages." },
  'pdf/girar': { label: 'Rotate pages', subtitle: 'Rotate every page of the PDF.' },
  'pdf/proteger': { label: 'Protect PDF', subtitle: 'Add a password to open the PDF.' },
  'pdf/desbloquear': {
    label: 'Unlock PDF',
    subtitle: 'Remove the password from a protected PDF (you need to know the current password).',
  },

  // Áudio e vídeo
  'audio-video/baixar-por-link': {
    label: 'Download video from link',
    subtitle: 'Download video or audio from a link, at the resolution you choose.',
  },
  'audio-video/extrair-audio': { label: 'Extract audio', subtitle: 'Extract just the audio from a video.' },
  'audio-video/converter-video': { label: 'Convert video', subtitle: 'Convert a video to another format and quality.' },
  'audio-video/converter-audio': { label: 'Convert audio', subtitle: 'Convert audio to another format.' },
  'audio-video/video-para-gif': { label: 'Video to GIF', subtitle: 'Turn a video into an animated GIF.' },
  'audio-video/cortar-media': { label: 'Trim audio/video', subtitle: 'Cut a section out of an audio or video file.' },
  'audio-video/juntar-media': { label: 'Merge audio/video', subtitle: 'Merge 2 or more audio or video files into one.' },
  'audio-video/remover-audio': { label: 'Remove video audio', subtitle: 'Make a video silent, with no audio track.' },
  'audio-video/velocidade-media': { label: 'Audio/video speed', subtitle: 'Speed up or slow down an audio or video file.' },
  'audio-video/extrair-frame': {
    label: 'Extract video frame',
    subtitle: 'Save a specific moment of the video as an image.',
  },
  'audio-video/transcrever': { label: 'Transcribe audio', subtitle: 'Turn audio into text.' },
  'audio-video/gerar-legenda': {
    label: 'Generate subtitles (.srt)',
    subtitle: 'Generate a subtitle file from an audio track.',
  },
  'audio-video/normalizar-audio': {
    label: 'Normalize audio volume',
    subtitle: "Adjust an audio file's volume to a standard level.",
  },

  // Dev Tools
  'dev-tools/json-formatter': { label: 'Format/validate JSON', subtitle: 'Format, validate, or minify JSON.' },
  'dev-tools/json-csv': { label: 'JSON ↔ CSV', subtitle: 'Convert between JSON (array of objects) and CSV.' },
  'dev-tools/xml-json': {
    label: 'XML ↔ JSON',
    subtitle: 'Convert XML to JSON and JSON to XML, with attributes and lists.',
  },
  'dev-tools/json-java': {
    label: 'JSON → Java',
    subtitle: 'Generate Java records or classes from a sample JSON.',
  },
  'dev-tools/sub-rede-ipv4': {
    label: 'IPv4 subnet calculator',
    subtitle: 'Network, mask, address range and splitting into smaller networks.',
  },
  'dev-tools/bases-numericas': {
    label: 'Number base converter',
    subtitle: 'Binary, octal, decimal and hexadecimal, without rounding large numbers.',
  },
  'produtividade/conversor-armazenamento': {
    label: 'Storage unit converter',
    subtitle: 'MB, GB, TB and bits, and why a 1 TB drive shows up as 931 GB.',
  },
  'dev-tools/json-typescript': {
    label: 'JSON → TypeScript',
    subtitle: 'Generate TypeScript interfaces from a JSON sample.',
  },
  'dev-tools/yaml-json': { label: 'YAML ↔ JSON', subtitle: 'Convert between YAML and JSON.' },
  'dev-tools/base64': { label: 'Base64', subtitle: 'Encode or decode text as Base64.' },
  'dev-tools/url-encode': { label: 'URL encode/decode', subtitle: 'Encode or decode text for use in URLs.' },
  'dev-tools/jwt-decoder': { label: 'JWT decoder', subtitle: 'View the header and payload of a JWT token.' },
  'dev-tools/uuid-generator': { label: 'UUID generator', subtitle: 'Generate one or more random UUIDs (v4).' },
  'dev-tools/hash-generator': { label: 'Hash generator', subtitle: 'Generate the SHA-1/256/384/512 hash of a text.' },
  'dev-tools/regex-tester': { label: 'Regex tester', subtitle: 'Test a regular expression against a text.' },
  'dev-tools/timestamp-converter': {
    label: 'Timestamp converter',
    subtitle: 'Convert between a Unix timestamp and a readable date.',
  },
  'dev-tools/color-converter': { label: 'Color converter', subtitle: 'Convert a color between HEX, RGB, and HSL.' },
  'dev-tools/case-converter': {
    label: 'Case converter',
    subtitle: 'Convert text between camelCase, snake_case, kebab-case, and more.',
  },
  'dev-tools/cron-to-text': {
    label: 'Cron → plain text',
    subtitle: 'Explain what a cron expression means in plain language.',
  },
  'dev-tools/diff-texto': {
    label: 'Text diff',
    subtitle: 'Compare two texts and see what was added, removed, or kept.',
  },
  'dev-tools/html-formatter': { label: 'HTML formatter', subtitle: 'Indent and tidy up a snippet of HTML.' },
  'dev-tools/consulta-dns': { label: 'DNS lookup', subtitle: 'A, MX, TXT and other records of a domain, and its email protection.' },
  'dev-tools/dados-dominio': { label: 'Domain details', subtitle: 'When it was created, when it expires and who registers it, or if it is available.' },
  'dev-tools/pacote-npm': { label: 'npm package', subtitle: 'Version, downloads and known security flaws of a package.' },
  'dev-tools/falhas-bibliotecas': { label: 'Library security flaws', subtitle: 'Paste a pom.xml, package.json or list and see the known security flaws.' },
  'dev-tools/comparar-bibliotecas': { label: 'Compare libraries', subtitle: '2 to 4 libraries side by side: version, license, popularity and flaws.' },
  'dev-tools/pacote-python': { label: 'Python package (PyPI)', subtitle: 'Version, license, dependencies and known security flaws of a package.' },
  'dev-tools/perfil-github': { label: 'GitHub profile', subtitle: 'Languages and most popular repositories of a user or organization.' },
  'dev-tools/css-formatter': { label: 'CSS formatter', subtitle: 'Indent and tidy up a snippet of CSS.' },
  'dev-tools/js-formatter': { label: 'JavaScript formatter', subtitle: 'Indent and tidy up a snippet of JavaScript.' },
  'dev-tools/sql-formatter': { label: 'SQL formatter', subtitle: 'Indent and tidy up a SQL query.' },
  'dev-tools/markdown-to-html': { label: 'Markdown → HTML', subtitle: 'Convert Markdown text to HTML.' },

  // Matemática e Finanças
  'matematica-financas/porcentagem': {
    label: 'Percentage calculator',
    subtitle: "Find X% of Y, what % X is of Y, or increase/decrease a value by X%.",
  },
  'matematica-financas/regra-de-tres': { label: 'Rule of three', subtitle: 'Solve a direct or inverse proportion.' },
  'matematica-financas/media': {
    label: 'Average calculator',
    subtitle: 'Calculate the simple or weighted average of a list of numbers.',
  },
  'matematica-financas/calculadora-cientifica': {
    label: 'Scientific calculator',
    subtitle: 'Basic operations, trigonometry, log, root, and power.',
  },
  'matematica-financas/desconto': {
    label: 'Discount calculator',
    subtitle: 'Calculate the final discounted price, or the % discount applied.',
  },
  'matematica-financas/margem-markup': {
    label: 'Profit margin and markup',
    subtitle: 'Calculate margin/markup from cost and price, or the price from a target.',
  },
  'matematica-financas/juros-simples': {
    label: 'Simple interest',
    subtitle: 'Calculate simple interest on an initial amount.',
  },
  'matematica-financas/juros-compostos': {
    label: 'Compound interest',
    subtitle: 'How much an amount grows over time, with or without regular deposits.',
  },
  'matematica-financas/taxas-do-dia': {
    label: 'Brazilian rates today',
    subtitle: 'Selic, CDI, savings, inflation and the official dollar rate, with market forecasts.',
  },
  'matematica-financas/poupanca-ou-cdb': {
    label: 'Savings account or CDB',
    subtitle: 'How much your money earns in each Brazilian option, after tax.',
  },
  'matematica-financas/correcao-inflacao': {
    label: 'Inflation adjustment',
    subtitle: 'See what an old amount in reais is worth today, by IPCA or IGP-M.',
  },
  'matematica-financas/financiamento': {
    label: 'Financing/loan',
    subtitle: 'Simulate fixed installments (Price Table amortization) for financing or a loan.',
  },
  'matematica-financas/alcool-gasolina': {
    label: 'Ethanol or gasoline',
    subtitle: 'Find out which fuel pays off based on price and your car\'s mileage.',
  },

  // Produtividade
  'produtividade/pomodoro': { label: 'Pomodoro', subtitle: 'Alternate focus and break cycles with the Pomodoro technique.' },
  'produtividade/cronometro': { label: 'Stopwatch', subtitle: 'Track elapsed time, with pause and reset.' },
  'produtividade/contagem-regressiva': {
    label: 'Countdown timer',
    subtitle: 'Set a time and watch the countdown to zero.',
  },
  'produtividade/diferenca-datas': {
    label: 'Date difference',
    subtitle: 'Calculate how many years, months, and days are between two dates.',
  },
  'produtividade/calculadora-idade': { label: 'Age calculator', subtitle: 'Calculate exact age from a birth date.' },
  'produtividade/dias-uteis': {
    label: 'Business days',
    subtitle: 'Count business days (holidays not considered) between two dates.',
  },
  'produtividade/calendario': { label: 'Calendar', subtitle: 'View a month as a calendar, navigate between months.' },
  'produtividade/conversor-unidades': {
    label: 'Unit converter',
    subtitle: 'Convert length, weight, volume, or temperature.',
  },

  // Utilitários
  'utilitarios/validar-cpf-cnpj': {
    label: 'CPF/CNPJ validator',
    subtitle: 'Check whether a CPF or CNPJ (Brazilian tax IDs) is valid by its check digit.',
  },
  'utilitarios/numero-por-extenso': {
    label: 'Number to words',
    subtitle: 'Convert a number or a Brazilian Real amount into written-out text (in Portuguese).',
  },
  'utilitarios/validar-email': {
    label: 'Email validator',
    subtitle: 'Check whether an email address is in the correct format.',
  },
  'utilitarios/codigo-de-barras': { label: 'Barcode generator', subtitle: 'Generate a barcode from a text or number.' },
  'utilitarios/qr-code': { label: 'QR code generator', subtitle: 'Generate a QR code from a text or link.' },
  'utilitarios/leitor-qr-code': { label: 'QR & barcode reader', subtitle: 'Read a QR code, barcode or Brazilian boleto with your camera or from an image.' },
  'utilitarios/loterias': {
    label: 'Brazilian lottery results',
    subtitle: 'See results for Mega-Sena, Lotofácil, Quina and others, and check your ticket.',
  },
  'utilitarios/senha-vazada': {
    label: 'Has my password leaked?',
    subtitle: 'Check whether a password appears in known breaches, without sending it to anyone.',
  },
  'utilitarios/gerador-senha': {
    label: 'Password generator',
    subtitle: 'Generate a secure random password with the criteria you choose.',
  },
  'utilitarios/lorem-ipsum': {
    label: 'Lorem Ipsum generator',
    subtitle: 'Generate placeholder text in words, sentences, or paragraphs.',
  },
  'utilitarios/numeros-aleatorios': {
    label: 'Random number generator',
    subtitle: 'Draw numbers within a range, with or without repetition.',
  },
  'utilitarios/gerador-pix': {
    label: 'Pix generator',
    subtitle: 'Create a Pix QR code and copy-paste code, with or without an amount.',
  },
  'utilitarios/sorteio-nomes': {
    label: 'Random name picker',
    subtitle: 'Paste the list of participants and draw one or more winners.',
  },
  'utilitarios/contador-caracteres': {
    label: 'Character counter',
    subtitle: 'Count characters, words, sentences and paragraphs as you type.',
  },
  'utilitarios/paleta-de-cores-gerador': {
    label: 'Color palette generator',
    subtitle: 'Generate a harmonious palette (complementary, analogous, triad...) from a color.',
  },
  'utilitarios/gradiente-css': {
    label: 'CSS gradient generator',
    subtitle: 'Build a linear or radial gradient and copy the ready-made CSS.',
  },
  'utilitarios/consultar-ddd': {
    label: 'Brazilian area codes',
    subtitle: 'Find where a Brazilian area code or phone number is from, or the code of a city.',
  },
  'utilitarios/popularidade-nomes': {
    label: 'Name popularity in Brazil',
    subtitle: 'How many people share your name in Brazil, and when it was in fashion.',
  },
  'utilitarios/dicionario-ingles': {
    label: 'English dictionary',
    subtitle: 'Meaning, examples, synonyms and pronunciation of English words.',
  },
  'utilitarios/neste-dia': {
    label: 'On this day',
    subtitle: 'What happened, who was born and who died on any day of the year.',
  },
  'utilitarios/codigos-bancos': {
    label: 'Brazilian bank codes',
    subtitle: 'Find the number of a bank by its name, or the bank by its number.',
  },
  'utilitarios/historico-cambio': {
    label: 'Exchange rate history',
    subtitle: 'Chart of the dollar, the euro and other currencies in reais, from 1 month to 10 years.',
  },
  'utilitarios/consulta-nutricional': {
    label: 'Nutrition facts',
    subtitle: 'Calories, sugar, sodium and more, from the barcode of the product.',
  },
  'utilitarios/deputados-federais': {
    label: 'Federal deputies of Brazil',
    subtitle: 'Party, allowance expenses and votes of each deputy, from official data.',
  },
  'utilitarios/senadores': {
    label: 'Senators of Brazil',
    subtitle: 'Party, expenses and votes of each senator, from official data.',
  },
  'utilitarios/consultar-cep': {
    label: 'CEP lookup',
    subtitle: 'Look up the address for a Brazilian postal code (CEP).',
  },
  'utilitarios/consultar-cnpj': {
    label: 'CNPJ lookup',
    subtitle: "Look up a Brazilian company's public data by its CNPJ.",
  },
  'utilitarios/feriados': { label: 'National holidays', subtitle: "View Brazil's national holidays for a year." },
  'utilitarios/tabela-fipe': {
    label: 'FIPE table',
    subtitle: "Look up a vehicle's average price via Brazil's FIPE table.",
  },
  'utilitarios/conversor-moedas': {
    label: 'Currency converter',
    subtitle: "Convert amounts between currencies using today's exchange rate.",
  },
  'utilitarios/localizador-ip': {
    label: 'IP locator',
    subtitle: 'View the approximate location of an IP address.',
  },
  'utilitarios/gerador-pessoas': {
    label: 'Fake person generator',
    subtitle: 'Generate fictitious personal data for testing (name, CPF, address, etc.).',
  },

  // Investidor
  'geografia/mapa-do-brasil': {
    label: 'Interactive map of Brazil',
    subtitle: 'Tap a state to see its capital, population, area, GDP and every city.',
  },
  'geografia/quiz-estados': {
    label: 'Which state is this?',
    subtitle: 'Guess the Brazilian state from its outline alone, in 10 rounds.',
  },
  'geografia/paises': {
    label: 'Country facts',
    subtitle: 'Pick on the map or the list: flag, capital, language, currency, population and GDP of the 193 UN member states.',
  },
  'geografia/quiz-bandeiras': {
    label: 'Flag quiz',
    subtitle: 'Guess the country from its flag, worldwide or by continent.',
  },
  'geografia/quiz-capitais': {
    label: 'Capitals quiz',
    subtitle: 'Guess the capital of countries around the world or of the states of Brazil.',
  },
  'geografia/previsao-do-tempo': {
    label: 'Weather forecast',
    subtitle: 'Weather now, in the next hours and over 7 days, in any city in Brazil.',
  },
  'geografia/qualidade-do-ar': {
    label: 'Air quality',
    subtitle: 'How the air is in any city in Brazil, and the forecast for tomorrow.',
  },
  'geografia/fases-da-lua': {
    label: 'Moon phases',
    subtitle: 'The Moon today or on any date, and when the next phases are.',
  },
  'geografia/fusos-horarios': {
    label: 'Time zones',
    subtitle: 'What time it is in other cities of the world, now or on any date.',
  },
  'geografia/coordenadas': {
    label: 'Coordinate converter',
    subtitle: 'Convert latitude and longitude between decimal, degrees, minutes and seconds, and UTM.',
  },
  'geografia/comparador': {
    label: 'Compare places',
    subtitle: '2 to 4 countries, Brazilian states or cities side by side: population, area, GDP and more.',
  },
  'geografia/raio-x-municipio': {
    label: 'Brazilian city profile',
    subtitle: 'Population, GDP, wages, education, sanitation and health of any city in Brazil.',
  },
  'geografia/distancia-viagem': {
    label: 'Distance and trip cost',
    subtitle: 'Distance between Brazilian cities, time, fuel, tolls and the share of each person.',
  },
  'geografia/perto-de-mim': {
    label: 'What is near me',
    subtitle: 'Places with a Wikipedia article around you or around a Brazilian city.',
  },
  'geografia/nascer-por-do-sol': {
    label: 'Sunrise and sunset',
    subtitle: 'When the sun rises and sets in any Brazilian city, and how long the day lasts.',
  },
  'geografia/clima-passado': {
    label: 'Weather on a past day',
    subtitle: 'What the weather was like in a Brazilian city on any day since 1940, such as the day you were born.',
  },
  'geografia/comparar-clima': {
    label: 'Compare the climate of cities',
    subtitle: 'Temperature and rain in two Brazilian cities, month by month, averaged over 10 years.',
  },
  'geografia/altitude': {
    label: 'Elevation of a place',
    subtitle: 'The elevation of a Brazilian city or any coordinates, with air pressure and the boiling point of water.',
  },
  'geografia/feriados-mundo': {
    label: 'World holidays',
    subtitle: 'The holidays of about 200 countries, up to 50 years back or ahead.',
  },
  'utilitarios/animais-plantas': {
    label: 'Encyclopedia of animals and plants',
    subtitle: 'Photos, classification, range and extinction risk of any species.',
  },
  'utilitarios/livros': {
    label: 'Books and ISBN',
    subtitle: 'Search for a book by title, author or ISBN and see the publisher, year and editions.',
  },
  'geografia/asteroides': {
    label: 'Asteroids near Earth',
    subtitle: 'Which ones pass near Earth in the next 30 days, how far away and how big.',
  },
  'geografia/energia-solar': {
    label: 'Solar energy',
    subtitle: 'How many solar panels cover your power use and how much they produce in your city.',
  },
  'geografia/terremotos': {
    label: 'Earthquakes around the world',
    subtitle: 'Where the ground shook in the last 24 hours or week, on a world map.',
  },
  'geografia/estacao-espacial': {
    label: 'Where is the Space Station',
    subtitle: 'The live position of the International Space Station and its next orbit.',
  },
  'investidor/visao-geral': {
    label: 'Overview',
    subtitle: 'Lookup tools for B3 (Brazilian stock exchange) stocks and REITs.',
  },
  'investidor/cotacao-b3': {
    label: 'B3 stock/REIT quote',
    subtitle: 'Look up the price and change of a B3 asset by its ticker.',
  },
  'investidor/comparador-b3': {
    label: 'B3 stock/REIT comparator',
    subtitle: 'Compare price, change, and P/E of up to 5 B3 assets side by side.',
  },
  'investidor/ranking-b3': {
    label: 'Daily ranking — B3 stocks',
    subtitle: "Today's top gainers, top losers, or most traded.",
  },
  'imagens/foto-3x4': {
    label: 'ID photo sheet',
    subtitle: 'Crop your photo and build a sheet of copies at the right size.',
  },
  'imagens/remover-dados-ocultos': {
    label: 'Remove hidden photo data',
    subtitle: 'Remove location, device and date before sharing, with no quality loss.',
  },
  'imagens/figurinha-whatsapp': {
    label: 'WhatsApp sticker',
    subtitle: 'Turn an image into a sticker in the right format and size.',
  },
  'pdf/assinar': {
    label: 'Sign PDF',
    subtitle: 'Draw your signature and place it on the page, without uploading the file.',
  },
  'matematica-financas/dividir-conta': {
    label: 'Split the bill',
    subtitle: 'Split the bill with service, charging less from who did not drink.',
  },
  'utilitarios/recibo': {
    label: 'Receipt generator',
    subtitle: 'Fill in the details and download a PDF receipt in Portuguese.',
  },
  'audio-video/figurinha-com-som': {
    label: 'Sticker with sound',
    subtitle: 'Join an image and audio in a short video to create the sticker in WhatsApp.',
  },
};

export function translateToolLabel(language: Language, categoryId: string, toolId: string, fallback: string): string {
  if (language === 'pt') return fallback;
  return TOOL_TRANSLATIONS[`${categoryId}/${toolId}`]?.label ?? fallback;
}

export function translateToolSubtitle(language: Language, categoryId: string, toolId: string, fallback: string): string {
  if (language === 'pt') return fallback;
  return TOOL_TRANSLATIONS[`${categoryId}/${toolId}`]?.subtitle ?? fallback;
}
