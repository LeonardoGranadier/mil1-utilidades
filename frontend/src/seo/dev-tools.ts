import { LOCAL_UTILITY_FAQ, type ToolSeoContent } from './shared';

export const CONTENT: Record<string, ToolSeoContent> = {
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
};
