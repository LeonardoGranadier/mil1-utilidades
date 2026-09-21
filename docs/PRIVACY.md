# Política de Privacidade

Última atualização: 21 de setembro de 2026.

> **Aviso**: este documento foi redigido com base no funcionamento real do código do Mil1 Utilidades (não é um modelo genérico) e busca seguir a Lei Geral de Proteção de Dados (LGPD, Lei nº 13.709/2018). Ainda assim, **não substitui aconselhamento jurídico profissional** — antes de tratar este projeto como um serviço público/comercial definitivo, recomenda-se revisão por um advogado.

## O que o Mil1 Utilidades faz

O Mil1 Utilidades é uma coleção de ferramentas web (encurtador de links, OCR, conversão de PDF, conversão de áudio/vídeo, transcrição de áudio). Hoje **não existem contas de usuário** — todas as ferramentas funcionam sem cadastro, login ou identificação pessoal.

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

### Cookies e rastreamento

O Mil1 Utilidades **não usa cookies, não tem contas de usuário, e não tem nenhum tipo de rastreamento/analytics** (como Google Analytics ou pixels de anúncio) no site.

## Infraestrutura (onde os dados ficam)

O projeto roda no [Railway](https://railway.com), que hospeda o servidor, o banco de dados (PostgreSQL — onde ficam os links encurtados) e a fila de processamento (Redis — dados transitórios, nunca persistidos). Esses provedores têm acesso técnico aos dados que passam pela infraestrutura, como qualquer serviço de hospedagem.

## Seus direitos (LGPD)

Como não há contas de usuário nem dados pessoais associados diretamente a alguém, a maior parte dos direitos previstos na LGPD (acesso, correção, portabilidade) não se aplica diretamente — não temos como identificar "seus" dados dentre os links encurtados por qualquer visitante. Ainda assim, se você quiser:

- Saber se um link específico que você criou ainda está no nosso banco;
- Pedir a remoção de um link encurtado específico;
- Tirar qualquer dúvida sobre este documento;

entre em contato: **leogranadier@gmail.com**.

## Alterações a este documento

Este documento pode ser atualizado conforme o projeto evolui (ex.: se contas de usuário forem implementadas no futuro). A data no topo indica a última revisão.
