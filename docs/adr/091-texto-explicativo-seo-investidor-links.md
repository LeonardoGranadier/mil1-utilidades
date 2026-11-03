# ADR-091 — Texto explicativo por ferramenta (SEO): Investidor e Links (fim da série)

**Status:** aceito

## Contexto

Nona e última rodada do texto explicativo: Investidor (visão geral, cotação, comparador e ranking) e Links (encurtador). Como nas rodadas anteriores, cada ferramenta foi testada com dados reais antes de escrever o texto: a brapi.dev com a chave local e o backend local com Postgres. Problemas encontrados:

- **Comparador quebrado para quase todo par.** O backend mandava a lista separada por vírgula (`/quote/PETR4,HGLG11`). O plano gratuito da brapi limita a **1 ativo por requisição** (`400 QUOTES_PER_REQUEST_EXCEEDED`), e o `fetchExternalJson` transformava isso em "Valor inválido.". Só os 4 tickers de demonstração (PETR4, VALE3, MGLU3, ITUB4) passavam, e o par padrão do formulário (PETR4 + VALE3) escondia o problema. Ticker inexistente também dava "Valor inválido.", sem dizer qual. Ticker repetido voltava duplicado, com `key` repetida no React.
- **Requisições simultâneas.** Na primeira correção, com pedidos em paralelo, o Playwright pegou `429 RATE_LIMITED`: "Limite de requisições simultâneas atingido". O plano gratuito também recusa pedidos ao mesmo tempo.
- **Ranking com 8 de 20.** O lote de 50 vindo da brapi era quase todo de ticker fracionário (`SHUL3F`, `MAPT3F`) ou sem volume. Depois do filtro de 100 mil papéis, sobravam 8 "altas" e 6 "baixas". Com lote maior, apareciam `RAIZ4` e `RAIZ4F` juntos, a mesma ação duas vezes.
- **Logo da brapi no lugar da empresa.** Para empresa sem logo, a brapi devolve `icons/BRAPI.svg`, a marca da própria brapi. A FASA3 aparecia no ranking com esse logo.
- **Encurtador:**
  - O erro de validação vinha em inglês ("url must be a URL address").
  - URL acima de 2084 caracteres, o limite padrão do `validator`, dava a mesma mensagem de "inválida".
  - `type="url"` fazia o navegador barrar "exemplo.com", o jeito comum de colar um endereço, com mensagem do próprio navegador.
  - `http://[::ffff:127.0.0.1]/` passava pelo bloqueio de endereços internos do ADR-018. O `URL` normaliza o endereço para `::ffff:7f00:1`, que não casava com nenhuma regra de IPv6, e o navegador conecta no IPv4 de dentro.
  - `https://banco.com.br@golpe.com` era aceito. O trecho antes do `@` é usuário, e o link abre golpe.com.

## Decisão

- **Comparador**: uma requisição por ticker, **em sequência** (`for…await`, nunca `Promise.all`). Os tickers repetidos são removidos depois de normalizar maiúsculas e espaços, e é preciso sobrar pelo menos 2 diferentes. Um 404 é juntado numa só mensagem com os códigos ("Ticker não encontrado: XXXX9."). Qualquer outro erro, como serviço fora do ar, sobe sem mudar.
- **Custo**: comparar 5 ativos gasta 5 requisições da cota mensal (15.000 no plano gratuito, ADR-047). Os 5 pedidos levam cerca de 1,5 s. Aceito: é o único jeito no plano atual. Se a cota apertar, o próximo passo é cache curto por ticker.
- **Ranking**: lote de 200, e ainda é uma requisição só. Tickers fracionários (`/\dB?F$/`, que pega `PETR4F` e `MRSA3BF`) ficam de fora em todos os tipos. Num dia real (2026-11-03), sobraram 48 "altas" válidas.
- **Logo**: `icons/BRAPI.svg` vira `null`, e o front já mostra a inicial do ticker.
- **Encurtador**:
  - Mensagens em PT no DTO.
  - `@MaxLength(8192)` com mensagem própria, e `max_allowed_length` alto no `@IsUrl` para os dois limites não se confundirem.
  - IPv4 embutido em IPv6 (`::ffff:a.b.c.d` e a forma em hexadecimal) passa pela mesma regra do IPv4.
  - URL com usuário ou senha é recusada, com o motivo na mensagem.
  - No front, `type="text" inputMode="url"`, e `normalizeUrlInput` acrescenta `https://` quando não há `://`.
- Texto SEO no mesmo molde, com o que as ferramentas não fazem:
  - cotação com até 30 min de atraso e, fora do pregão, a última sessão;
  - sem índices (Ibovespa); empresa estrangeira só pelo BDR;
  - ranking só de ações, com "mais negociadas" medido em quantidade de papéis, não em reais;
  - link sem prazo de validade, sem edição e sem estatística visível;
  - o clique é gravado só com data e hora (`LinkClick` tem `shortLinkId` e `clickedAt`).

## Verificação

- Testes novos que falham no código antigo: 9 do serviço de utilidades. Unitários e e2e do encurtador cobrem mensagens em PT, os dois limites de tamanho, IPv4 embutido e credenciais; os e2e rodam com Postgres e Redis reais. Há também um teste de que o comparador nunca tem duas requisições abertas ao mesmo tempo.
- Backend: 325/325, sendo que um teste de transcrição falhou uma vez sob carga, passou 3/3 isolado e passou em duas suítes completas seguidas. Frontend: 1127/1127. `tsc` e `oxlint` limpos.
- Build: "95 ferramentas (95 com texto explicativo)".
- Backend real + build do front + Playwright, 16/16 duas vezes, sem nenhum 429 no log:
  - "exemplo.com/teste" vira link que redireciona com 302 para `https://exemplo.com/teste…`;
  - credenciais, domínio sem TLD e `::ffff:127.0.0.1` são recusados com mensagem em PT;
  - comparador PETR4 + HGLG11 + "petr4" mostra 2 linhas, com "—" no P/L do FII; XXXX9 é nomeado;
  - ranking com 10 e depois 20 ações, sem fracionário e sem o logo da brapi;
  - as 5 páginas com `FAQPage`, sem rolagem lateral a 360 px; link relacionado navega; nenhum erro de página.
- **Produção**: a brapi responde `401 INVALID_TOKEN` para a chave configurada no Railway (visto nos logs). Hoje só os 4 tickers de demonstração funcionam lá, inclusive na cotação simples. A chave precisa ser gerada de novo no painel da brapi e atualizada na variável `BRAPI_API_KEY` do serviço backend.

## Consequências

- Texto explicativo completo: 95 de 95 ferramentas. O `seoContent.spec` passa a exigir texto em todas as categorias.
- Ao integrar uma API com plano gratuito, testar com dados **fora** dos exemplos de demonstração: o par padrão do formulário escondeu o defeito desde o ADR-047.
- Com o PWA, depois da primeira visita o service worker serve o app shell nas navegações. Para conferir o HTML pré-renderizado no Playwright, use `serviceWorkers: 'block'`. Crawlers não usam service worker.
