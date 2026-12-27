import { LOCAL_UTILITY_FAQ, DECIMAL_INPUT_FAQ, type ToolSeoContent } from './shared';

export const CONTENT: Record<string, ToolSeoContent> = {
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
};
