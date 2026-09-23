# ADR-029 — Segunda leva da categoria "Utilitários": BrasilAPI para CEP, CNPJ, feriados e FIPE

**Status:** aceito

## Contexto

Continuação do ADR-028 — segunda das 4 levas de ferramentas escolhidas pelo usuário a partir da referência de 12 utilitários. Este grupo ("APIs públicas brasileiras"): **Consulta de CEP, Consulta de CNPJ, Feriados nacionais e estaduais, Tabela FIPE**. Diferente da primeira leva (100% local, ADR-028), essas 4 genuinamente precisam de uma fonte de dados externa — nenhuma delas é computável localmente.

## Decisão

**BrasilAPI** (`brasilapi.com.br`, projeto open source mantido pela comunidade, sem custo, sem chave de API) como único provedor para as 4 — em vez de misturar vários provedores (ViaCEP só para CEP, ReceitaWS só para CNPJ etc.), um provedor único simplifica o cliente HTTP e a superfície de decisão (um ToS, um comportamento de erro pra entender).

- **Proxy pelo nosso backend** (`backend/src/modules/utilities/`, novo módulo `UtilitiesModule`), não chamado direto do frontend — diferente do ADR-028. A BrasilAPI já libera CORS (`access-control-allow-origin: *`), então tecnicamente daria pra chamar direto do navegador, mas aqui (ao contrário das ferramentas 100% locais do ADR-028) o dado *sempre* vai sair do usuário pra um terceiro de qualquer jeito — não há ganho de privacidade em pular nosso backend. Proxied mantém a mesma arquitetura documentada do resto do projeto (`docs/API.md`, um endpoint por operação, rate limiting/log de request já cobrindo tudo via `ThrottlerGuard`/`RequestLoggerMiddleware` globais) e evita expor no cliente qual provedor terceiro é usado.
- `GET /api/v1/utilities/cep/:cep`, `GET /api/v1/utilities/cnpj/:cnpj`, `GET /api/v1/utilities/feriados/:ano`, e a cadeia FIPE em 4 passos: `GET .../fipe/marcas/:tipo` → `GET .../fipe/modelos/:tipo/:marcaId` → `GET .../fipe/anos/:tipo/:marcaId/:modeloId` → `GET .../fipe/detalhes/:tipo/:marcaId/:modeloId/:anoId` (`tipo` ∈ `carros`/`motos`/`caminhoes`).
- `brasil-api.client.ts`: wrapper único (`fetchBrasilApi()`) reaproveitado pelos 7 métodos de `UtilitiesService` — mesmo padrão do `fetch` nativo + `AbortController` (timeout 10s) já usado em `OpenAiTranscriptionService` (ADR-021). Mapeia status da BrasilAPI pros nossos próprios: `404` → `NotFoundException` (mensagem própria por chamador), `400` → `BadRequestException` genérica, qualquer outro erro (rede, 5xx, 429) → `BadGatewayException` genérica — nunca expõe o corpo de erro real da BrasilAPI ao cliente, só loga internamente.

### Só feriados **nacionais** — não "nacionais e estaduais" como a referência original pedia

A BrasilAPI (e nenhuma outra fonte gratuita conhecida, pesquisado antes de implementar) cobre feriados estaduais/municipais — eles variam por estado/cidade e não têm uma fonte única centralizada e confiável. Ferramenta implementada como "Feriados nacionais", escopo reduzido de forma explícita e documentada, não escondida.

## Motivo

### Investigação real antes de implementar: qual endpoint FIPE usar

A BrasilAPI tem *dois* jeitos de consultar preço: `GET /fipe/preco/v1/{fipeCode}` (precisa já saber o código oficial FIPE) e `GET /fipe/detalhes/v1/{tipo}/{marca}/{modelo}/{ano}` (aceita os IDs que vêm das próprias listas de marca/modelo/ano). Testado **antes** de escrever qualquer código: `/fipe/preco/v1/{fipeCode}` estava respondendo `{"message":"Fonte de dados FIPE temporariamente indisponível..."}` de forma consistente (confirmado lendo o código-fonte público da BrasilAPI no GitHub — essa mensagem é um catch-all embutido pra qualquer falha da fonte oficial da FIPE, sugerindo instabilidade recorrente desse caminho específico). `/fipe/detalhes/v1/...` — o caminho que uma UI em cascata (marca → modelo → ano) realmente precisa — funcionou perfeitamente em todos os testes reais. Decisão: usar só `detalhes`, nunca `preco`.

### Bug real achado testando de ponta a ponta: Cloudflare bloqueava o `fetch` do Node (não a BrasilAPI em si)

Depois de implementado, um teste ao vivo contra um CNPJ nunca consultado antes (não cacheado) voltou `502` — investigado a fundo em vez de assumir "a API caiu":

1. `curl` direto pro mesmo endpoint funcionava sempre.
2. Um script Node isolado usando `fetch()` nativo sem nenhum header extra recebia **`403 Forbidden`** direto da Cloudflare (a CDN na frente da BrasilAPI), só em endpoints não cacheados — CNPJs já consultados por qualquer usuário (cache do CDN) passavam disfarçados.
3. Testado: adicionar qualquer `User-Agent` identificável (`curl/8.5.0` como teste, depois um de verdade: `Mil1Utilidades/1.0 (+https://www.mil1utilidades.com.br)`) resolve — a proteção contra bot da Cloudflare bloqueia requisições sem User-Agent reconhecível, não é rate limit nem instabilidade da BrasilAPI.

`fetchBrasilApi()` agora sempre envia um `User-Agent` identificando o projeto de verdade (não um genérico copiado de outra ferramenta) em toda chamada — sem essa descoberta, **toda consulta de CNPJ não cacheada teria ido pro ar quebrada**, funcionando só por acaso para códigos que alguém já tivesse consultado antes.

## Consequências

- **Nenhuma variável de ambiente nova** — sem chave de API, sem configuração.
- **Dependência de disponibilidade de terceiro**: se a BrasilAPI cair, as 4 ferramentas ficam indisponíveis (erro `502` claro pro usuário, não um erro genérico/quebrado) — mesmo trade-off já aceito pra transcrição via OpenAI (ADR-021).
- Frontend: novo `frontend/src/services/utilities.ts` (7 funções `apiGet` simples, sem upload de arquivo) e 4 componentes novos em `features/utils/` — `CepLookupForm`, `CnpjLookupForm`, `FeriadosForm`, `FipeLookupForm` (o único com estado em cascata: 4 seleções dependentes, cada uma carregando a próxima lista só depois de escolhida). Categoria "Utilitários" ganha `groups` (mesmo campo do ADR-025) — 9 ferramentas agora, organizadas em "Validadores", "Geradores" e "Consultas".
- Restam 2 grupos da referência original: Conversor de Moedas + Localizador de IP, e Gerador de Pessoas — ADRs separados.
