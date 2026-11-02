# ADR-089 — Texto explicativo por ferramenta (SEO): Dev Tools, parte 1 (dados, geradores e conversores), e ferramentas que alteravam dados

**Status:** aceito

## Contexto

Sétima rodada do texto explicativo (ADR-075 a 088). Dev Tools tem 19 ferramentas e foi dividida em duas rodadas; esta cobre 11: formatar JSON, JSON ↔ CSV, YAML ↔ JSON, Base64, URL, JWT, UUID, hash, timestamp, cores e case. Conferindo cada uma com entradas reais, apareceram bugs, alguns graves por **mudarem os dados sem avisar**, justamente em ferramentas de desenvolvedor:

- **Formatar JSON** fazia `JSON.parse` + `JSON.stringify`: `12345678901234567890` virava `12345678901234567000`, `1.10` virava `1.1`, `1e2` virava `100`, e de `{"a": 1, "a": 2}` sobrava `{"a":2}`. A mensagem de erro era só a do navegador, em inglês.
- **JSON → CSV**: um valor aninhado virava `[object Object]`; um `\r` dentro de um valor saía sem aspas e quebrava a linha.
- **CSV → JSON**: só vírgula como separador. O CSV do Excel em português usa `;`, e tudo virava uma coluna só (`{"nome;idade": "Ana;30"}`). Colunas além do cabeçalho eram descartadas sem aviso.
- **Timestamp**: `new Date(texto)` lia "01/02/2024" no formato americano (**2 de janeiro**), recusava "13/02/2024" e tratava "2024-01-01" como meia-noite UTC, mas "2024-01-01T00:00" como horário local. Um timestamp em milissegundos lido como segundos dava o ano 55840, sem aviso.
- **Base64**: recusava o alfabeto de URL (`-` e `_`, de JWT) e, com conteúdo binário (uma imagem), mostrava caracteres quebrados.
- **Cores**: recusava a sintaxe moderna do CSS (`rgb(255 0 0)`, `rgb(255 0 0 / 50%)`), que o DevTools do Chrome mostra, e HEX com transparência; em `rgba()`, a transparência sumia sem aviso.
- **Case**: a separação de palavras usava só A-Z, então "códigoÚnico" não se separava.
- **Hash**: o hash da entrada anterior ficava na tela depois de editar o texto ou trocar o algoritmo.

## Decisão

- **Formatar JSON**: `JSON.parse` só valida. A saída é o texto original reindentado por um percorredor de caracteres que copia as strings como estão e só mexe no espaço entre os elementos (`{}` e `[]` vazios ficam numa linha, como no `JSON.stringify`). Erro com prefixo "JSON inválido:". Os conversores (JSON → YAML, JSON → CSV) continuam passando por `JSON.parse`; não preservar número acima de 2^53 neles é aceito, porque o resultado é outro formato.
- **CSV**: separador detectado pelo cabeçalho (vírgula, `;` ou tab, o mais frequente fora de aspas; vírgula no empate). Linha com mais colunas que o cabeçalho é erro, com o número da linha; com menos, continua aceita. Valor aninhado vira texto JSON na célula; `\r` vai entre aspas. O CSV gerado continua com vírgula (a FAQ explica como importar no Excel).
- **Timestamp**: leitura explícita de dd/mm/aaaa (hora opcional) e ISO 8601 (hora e fuso opcionais), com validação de dia, mês e hora. Sem fuso, vale o horário do aparelho, inclusive em "aaaa-mm-dd" (mudança deliberada: igual ao resto do site, e o rótulo diz isso). O resultado mostra a data lida. Com "segundos" e |número| ≥ 10^11 (ano 5138), aparece um aviso de que parece estar em milissegundos.
- **Base64**: `-`/`_`, falta de `=` e quebras de linha são aceitos; a decodificação usa `TextDecoder` com `fatal: true` e, se não for UTF-8, avisa que o conteúdo parece ser um arquivo.
- **Cores**: vírgulas ou espaços, `/ alpha`, `deg`, decimais, HEX de 3, 4, 6 ou 8 dígitos, com ou sem `#`. A transparência continua sem ser convertida, mas o formulário avisa (`alphaIgnored`).
- **Case**: `\p{Ll}`/`\p{Lu}` no lugar de `[a-z]`/`[A-Z]`.
- **Hash**: o resultado é apagado ao editar o texto ou trocar o algoritmo, e um cálculo que termina depois de uma mudança é descartado (contador de pedido).
- Texto SEO: mesmo molde, dizendo o que as ferramentas não fazem: YAML sem comentários e um documento por vez; CSV → JSON com tudo como texto; hash só de texto e SHA não serve para guardar senhas; JWT não verifica assinatura (e o token não sai do navegador); só UUID v4.

## Verificação

- Testes novos para cada bug, que falham no código antigo: 53 dos 153 testes desses arquivos falham com o código de antes. Inclui 300 JSONs aleatórios comparados com `JSON.stringify` nos dois modos, e o timestamp nos fusos UTC, Asia/Kolkata (+05:30) e America/New_York. Suíte completa: 1079/1079. `tsc -b` e `oxlint` limpos.
- Desempenho e ReDoS: os regex novos e os parsers com entradas de 20 a 50 mil caracteres feitas para travar, JSON de 2,5 MB e CSV de 100 mil linhas, tudo junto em menos de 0,5 s.
- `npm run build`: "95 ferramentas (82 com texto explicativo)".
- nginx real + Playwright: `FAQPage` nas 11 páginas sem JavaScript; no navegador, cada bug acima refeito com a entrada que falhava; link relacionado navega; as 11 páginas a 360 px, sem rolagem lateral; nenhum erro de página.

## Consequências

- 82 de 95 ferramentas com texto. Faltam Dev Tools parte 2 (8: regex, cron, diff e os 5 formatadores), Investidor (4) e Links (1).
- Ferramenta que formata ou reindenta um formato não deve passar por parse + serialização se isso puder mudar valores.
