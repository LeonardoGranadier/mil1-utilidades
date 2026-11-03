# ADR-092 — Mensagens de erro do framework e da rede em português

**Status:** aceito

## Contexto

Com o backend fora do ar ou sem internet, qualquer ferramenta mostrava a mensagem crua do navegador: "Failed to fetch" no Chrome, "Load failed" no Safari, "NetworkError when attempting to fetch resource." no Firefox. Testando com o backend local, outras mensagens fixas do framework também chegavam ao formulário em inglês:

| Situação | Antes |
|---|---|
| Arquivo acima do limite (todos os uploads) | `413 File too large` |
| Arquivos demais (juntar PDFs, juntar mídia) | `400 Too many files` |
| Envio sem arquivo | `400 File is required` |
| Upload interrompido | `400 Multipart: Unexpected end of form` |
| Limite de requisições (60/min) | `429 ThrottlerException: Too Many Requests` |
| Corpo JSON acima de 100 kb | **`500` "Erro interno do servidor"**, e ia para o Sentry |
| Resposta sem JSON (HTML de 502 do proxy) | "Erro 502 ao chamar /utilities/…" |

Só os formulários de transcrição e legenda checam o tamanho antes de enviar. A maioria não mostra o limite, então "File too large" não dizia nem o que fazer.

Também com o backend fora do ar, `useAuth` (`.then().finally()`, sem `.catch`) gerava promise rejeitada sem tratamento a cada carregamento de página.

## Decisão

- **Backend, `AllExceptionsFilter`**: traduz as mensagens fixas do Multer, do `ParseFilePipe` e do body-parser, comparando o texto. O Nest não deixa configurar essas mensagens, e o próprio Nest também compara texto (`transformException`). Mensagem fora da lista passa sem mudança.
  - O 413 de arquivo diz o limite real da rota: "O arquivo passa do limite de 20 MB desta ferramenta.". A tabela fica em `common/upload-limits.ts` e importa as **mesmas constantes** que configuram o Multer, então não diverge. Para isso, o limite de 10 arquivos de `media/merge` virou a constante `MAX_MERGE_MEDIA_FILES`.
  - Erro 4xx de http-errors com `expose: true`, como o corpo grande demais do body-parser, mantém o status (413), em vez de virar 500. Erro com status 5xx ou sem `expose` continua 500 genérico.
- **Throttler**: `errorMessage` em PT, sem citar a duração da janela, porque ela vem de variável de ambiente.
- **Frontend, `services/api.ts`**: `request()` envolve o `fetch`. Falha de rede vira "Não foi possível conectar ao servidor…", no idioma escolhido no site. `AbortError` passa como está. Resposta sem `message` vira texto por status: 413, 429, 5xx e os demais. `auth.ts` usa o mesmo `request()`.
- **`useAuth`**: se a verificação de sessão falhar, o site segue como "sem conta". Ele funciona igual sem login (ADR-039).
- Fora de escopo: JSON malformado ("Unexpected end of JSON input"). O Nest o transforma em `BadRequestException` sem `cause`, e ele só acontece com cliente programático, porque o site sempre manda JSON válido. Rota inexistente ("Cannot GET …") também não chega ao usuário.

## Verificação

- Testes novos que falham no código antigo: 13 do filtro, 8 do `api.ts` (as três mensagens de rede, em todas as funções, mais EN e `AbortError`) e 1 do `useAuth`. O e2e de rate limit confere a mensagem do 429.
- Backend 339/339, frontend 1136/1136. `tsc` e `oxlint` limpos, builds ok.
- Backend real + build do front + Playwright:
  - PDF de 21 MB no "Girar PDF" mostra "O arquivo passa do limite de 20 MB desta ferramenta.".
  - Com o backend derrubado, o encurtador mostra a mensagem de conexão em PT e, com o site em EN, em inglês, sem nenhum erro de página. Antes da correção do `useAuth`, apareciam 2 por carregamento.
  - O roteiro do ADR-091 continua 16/16.

## Consequências

- Mensagem de framework nova que chegar ao usuário em inglês entra na lista de `translateFrameworkMessage`.
- Rota de upload nova precisa de uma linha em `common/upload-limits.ts`. Sem ela, a mensagem continua em PT, mas sem o número.
