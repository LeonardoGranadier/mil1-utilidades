# Política de Privacidade

Última atualização: 27 de dezembro de 2026.

> **Aviso**: este documento foi redigido com base no funcionamento real do código do Mil1 Utilidades (não é um modelo genérico) e busca seguir a Lei Geral de Proteção de Dados (LGPD, Lei nº 13.709/2018). Ainda assim, **não substitui aconselhamento jurídico profissional** — antes de tratar este projeto como um serviço público/comercial definitivo, recomenda-se revisão por um advogado.

## O que o Mil1 Utilidades faz

O Mil1 Utilidades é uma coleção de ferramentas web (encurtador de links, OCR, conversão de PDF, conversão de áudio/vídeo, transcrição de áudio, e outras que não tocam nosso servidor — rodam inteiras no seu navegador). **Nenhuma ferramenta exige conta** — todas funcionam sem cadastro, login ou identificação pessoal. Existe uma conta **opcional** (login com Google), descrita abaixo, só para quem quer sincronizar favoritos/histórico entre aparelhos.

## Dados que coletamos

### Arquivos que você envia (imagens, PDFs, áudio, vídeo)

Arquivos enviados para processamento (OCR, conversão, compressão, transcrição etc.) são tratados como **temporários**:

- Ficam em memória ou em um arquivo temporário no disco do servidor só durante o processamento.
- São apagados **imediatamente** após o processamento terminar.
- Para as ferramentas que processam em fila (assíncronas — a maioria das operações pesadas): o arquivo de entrada é apagado assim que o processamento termina; o **resultado** (ex.: o PDF comprimido, o áudio convertido) fica disponível para download por até **10 minutos**, depois é apagado automaticamente, mesmo que ninguém baixe.
- **Nunca armazenamos seus arquivos de forma permanente**, nem os associamos a você de alguma forma.

### Links encurtados

Ao encurtar um link, guardamos permanentemente: a URL original, o código curto gerado e a data de criação. Não pedimos nem guardamos nenhuma informação sobre quem criou o link (sem conta, sem e-mail, sem IP associado ao link).

Cada vez que alguém acessa um link encurtado, registramos **apenas a data/hora do acesso** — nenhuma outra informação (não gravamos endereço IP, navegador, localização ou qualquer identificador do visitante).

### Logs técnicos do servidor

Como qualquer aplicação web, o servidor registra logs básicos de cada requisição (método HTTP, rota, código de status, tempo de resposta) para fins de operação e depuração. Esses logs **não incluem endereço IP nem conteúdo de arquivos enviados**, e ficam retidos pela infraestrutura de hospedagem (Railway) conforme a política própria dela, não em um banco de dados nosso.

### Rastreamento de erros (Sentry)

Quando algo dá errado de forma inesperada no servidor (um erro real, não um simples "arquivo inválido"), detalhes técnicos do erro (mensagem, stack trace, rota afetada) são enviados a um serviço terceiro, o [Sentry](https://sentry.io), para nos ajudar a identificar e corrigir problemas. Por padrão, o SDK usado não envia informações que identifiquem o visitante (como IP) — essa opção não foi habilitada neste projeto. **O conteúdo dos arquivos que você envia nunca é incluído** nesses relatórios de erro.

### Transcrição de áudio (produção)

Em produção, a transcrição de áudio (converter fala em texto) é feita por um serviço terceiro pago, a [OpenAI](https://openai.com) (API de transcrição). Isso significa que, **só quando você usa especificamente a ferramenta de transcrição**, o conteúdo do seu arquivo de áudio é enviado à OpenAI para processamento, sujeito à [política de privacidade da OpenAI](https://openai.com/policies/privacy-policy). Nenhuma outra ferramenta (OCR, conversão de PDF, conversão de áudio/vídeo sem transcrição) envia conteúdo a terceiros.

### Baixar vídeo por link

Quando você usa essa ferramenta, o link que você cola é enviado ao nosso servidor, e é **o servidor** (não o seu navegador) que baixa o arquivo do site de origem (o site do link que você colou). Por isso, para o arquivo em si, o site de origem vê o endereço do nosso servidor, não o seu. A única exceção é a **miniatura** que aparece depois de você clicar em "Ver opções": ela é carregada pelo seu navegador direto do site de origem (o que revela o seu IP a ele, como qualquer imagem de outro site), sem enviar de qual página você veio. O arquivo baixado, o link e o título do vídeo ficam guardados no servidor por **até 60 minutos**, para você salvar o arquivo, e depois são apagados automaticamente. Se o download falhar, o link pode aparecer no log técnico do servidor para depuração. Nada disso é associado ao seu IP ou à sua conta.

### Remover fundo de imagem

Essa ferramenta roda inteiramente no seu navegador — sua imagem **nunca** é enviada a lugar nenhum, nem para nossos servidores nem para terceiros. A única exceção é técnica, não envolve a sua imagem: na primeira vez que você usa a ferramenta, seu navegador baixa diretamente do [Hugging Face](https://huggingface.co) (~6,6MB) o modelo de inteligência artificial que faz o recorte — um download de dados públicos, na direção contrária de um upload, sujeito à [política de privacidade do Hugging Face](https://huggingface.co/privacy). Esse download fica em cache no seu navegador; visitas seguintes não repetem o download.

### Loterias, inflação, senha vazada, geografia e curiosidades

Estas ferramentas consultam uma fonte pública **direto do seu navegador**, sem passar pelo nosso servidor. Como em qualquer acesso a outro site, a fonte vê o seu endereço IP:

- **Resultado das loterias**: a Caixa recebe a loteria e o número do concurso. As dezenas da sua aposta não são enviadas.
- **Consulta de DNS**: a Cloudflare recebe o domínio digitado.
- **Dados de um domínio**: o registro oficial do final do domínio (como o Registro.br) recebe o domínio digitado, e a IANA informa qual é esse registro. O nome do dono não é mostrado.
- **Falhas em bibliotecas**: o texto colado é lido no navegador. O OSV.dev e o deps.dev, do Google, recebem só os nomes e as versões das bibliotecas, inclusive os de bibliotecas internas que estiverem no texto.
- **Comparar bibliotecas**: o deps.dev, o OSV.dev, o npm e o PyPI recebem os nomes das bibliotecas.
- **Pacote Python**: o PyPI e o OSV.dev recebem o nome e a versão do pacote.
- **Pacote do npm**: o npm e o OSV.dev recebem o nome e a versão do pacote.
- **Perfil do GitHub**: o GitHub recebe o nome de usuário digitado.
- **Deputados federais e Senadores**: os dados chegam pelo nosso servidor, que consulta a Câmara e o Senado sem repassar nada sobre você. As fotos são carregadas direto dos sites oficiais.
- **Histórico de câmbio**: a Frankfurter recebe a moeda e o período que você escolheu.
- **Consulta nutricional**: o Open Food Facts recebe o código de barras do produto. A foto do código não é enviada.
- **Códigos de bancos**: a BrasilAPI recebe só o pedido da lista. O que você digita na busca não é enviado.
- **Dicionário de inglês**: o dictionaryapi.dev recebe a palavra digitada. A leitura em voz alta usa a voz do seu aparelho ou navegador; alguns navegadores geram essa voz na internet.
- **Energia solar**: a NASA recebe as coordenadas da cidade que você escolheu, nunca a sua localização. O consumo e o preço não são enviados.
- **Asteroides perto da Terra**: a lista chega pelo nosso servidor, que consulta a NASA sem repassar nada sobre você.
- **Tempo em um dia do passado e comparação do clima**: o Open-Meteo recebe as coordenadas das cidades que você escolheu e a data, nunca a sua localização.
- **Altitude de um lugar**: o Open-Meteo recebe as coordenadas da cidade escolhida ou as que você digitar.
- **Feriados pelo mundo**: o Nager.Date recebe o país e o ano.
- **Enciclopédia de animais e plantas**: o iNaturalist recebe o nome que você digita e envia as fotos; o GBIF recebe o nome científico e envia o mapa.
- **Livros e ISBN**: o título, autor ou ISBN digitado vai para a Open Library, que também envia as capas. Um ISBN vai ainda para a BrasilAPI.
- **Qualidade do ar**: o Open-Meteo recebe as coordenadas da cidade que você escolheu, nunca a sua localização.
- **Popularidade de nomes**: o IBGE recebe o primeiro nome e o estado que você consultou.
- **Neste dia na história**: a Wikipédia recebe o dia e o mês que você escolheu.
- **Selic, CDI e dólar hoje** e **Poupança ou CDB**: o Banco Central recebe só o pedido das taxas. O valor e o prazo que você digita não são enviados.
- **Correção pela inflação**: o Banco Central recebe só qual índice foi pedido. O valor e a data que você digita não são enviados.
- **Minha senha já vazou?**: o [Pwned Passwords](https://haveibeenpwned.com/Passwords) recebe só os 5 primeiros dos 40 caracteres de um código (SHA-1) calculado da senha. **A senha nunca é enviada nem guardada.**
- **Mapa do Brasil interativo**: o IBGE recebe qual estado você abriu.
- **Raio-x dos países**: o Banco Mundial recebe qual país você abriu.
- **Previsão do tempo**: o Open-Meteo recebe as coordenadas da cidade que você escolheu, nunca a sua localização.
- **Raio-x do município**: o IBGE recebe qual cidade você abriu.
- **Comparador de lugares**: o Banco Mundial (países) ou o IBGE (estados e cidades) recebe quais lugares você comparou.
- **O que tem perto de mim**: a Wikipédia recebe o ponto da busca. Se você escolher usar a sua localização e permitir no navegador, esse ponto é onde você está, arredondado para cerca de 100 metros. Nós não o recebemos nem guardamos. Se escolher uma cidade, vai só a posição dela.
- **Terremotos no mundo**: o USGS (serviço geológico dos Estados Unidos) recebe o período escolhido.
- **Onde está a Estação Espacial**: o site Where the ISS at? (wheretheiss.at) recebe os pedidos de posição da estação, nunca a sua localização.

### Login com Google (opcional)

Se você optar por clicar em "Entrar com Google" (não é obrigatório, nenhuma ferramenta exige isso), coletamos e armazenamos: seu nome, e-mail, foto de perfil (se pública) e um identificador único do Google — usados só para saber quem você é entre uma visita e outra, nada mais. Não pedimos nem recebemos sua senha do Google em nenhum momento (o login é feito inteiramente pelo próprio Google — nós nunca vemos sua senha).

Ao logar, dois dados passam a ser guardados associados à sua conta, pra sincronizar entre aparelhos:

- **Favoritos**: quais ferramentas você marcou com a estrela.
- **Histórico**: as últimas 15 ferramentas que você usou, com a data/hora de cada uma.

Isso é uma extensão direta do que já acontecia localmente no seu navegador (sem login) — a diferença é que, logado, passa a acompanhar você entre aparelhos diferentes, em vez de ficar preso a um navegador só.

**Você pode excluir sua conta a qualquer momento** (botão "Excluir conta", no menu da sua conta) — isso apaga imediata e permanentemente seu cadastro, favoritos e histórico salvos. Não guardamos nenhuma cópia depois disso.

### Cookies

Usamos **um único cookie**, e só se você logar com Google: um cookie técnico de sessão (`mil1_session`), que serve pra saber que é você em requisições seguintes — não é usado para rastreamento, publicidade ou perfil de navegação, e não é compartilhado com terceiros. Sem login, o site **não usa cookie nenhum**.

Fora isso, o Mil1 Utilidades **não tem nenhum tipo de rastreamento/analytics** (como Google Analytics ou pixels de anúncio) no site.

## Infraestrutura (onde os dados ficam)

O projeto roda no [Railway](https://railway.com), que hospeda o servidor, o banco de dados (PostgreSQL — onde ficam os links encurtados) a fila de processamento (Redis — só o endereço do arquivo temporário e as opções escolhidas, apagados quando a tarefa termina) e o serviço de download por link (arquivos temporários, apagados em até 60 minutos). Esses provedores têm acesso técnico aos dados que passam pela infraestrutura, como qualquer serviço de hospedagem.

## Seus direitos (LGPD)

**Se você tem uma conta (logou com Google)**: você pode excluir sua conta e todos os dados associados (favoritos, histórico) a qualquer momento, direto pelo próprio site — botão "Excluir conta" no menu da sua conta. É imediato e definitivo, não guardamos backup depois disso. Você também pode pedir uma cópia dos seus dados, correção de alguma informação, ou tirar dúvidas — nesse caso, entre em contato: **leogranadier@gmail.com**.

**Sem conta (a maioria do uso do site)**: não há dados pessoais associados diretamente a você, então a maior parte dos direitos previstos na LGPD (acesso, correção, portabilidade) não se aplica — não temos como identificar "seus" dados dentre os links encurtados por qualquer visitante anônimo. Ainda assim, se você quiser:

- Saber se um link específico que você criou ainda está no nosso banco;
- Pedir a remoção de um link encurtado específico;
- Tirar qualquer dúvida sobre este documento;

entre em contato: **leogranadier@gmail.com**.

## Alterações a este documento

Este documento pode ser atualizado conforme o projeto evolui. A data no topo indica a última revisão.
