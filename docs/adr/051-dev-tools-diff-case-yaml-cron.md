# ADR-051 — Dev Tools: diff de texto, conversor de case, YAML↔JSON, cron→texto

**Status:** aceito

## Contexto

Depois de fechar a rodada de "Mil1 Investidor" (ADR-047 a 050), o usuário pediu pra continuar em "Dev Tools" e perguntou o que mais dava pra implementar. Levantados os gaps mais comuns nesse tipo de catálogo em relação ao que já existe (15 ferramentas: JSON, JSON↔CSV, Base64, URL encode, JWT, UUID, hash, regex, timestamp, cores, formatadores HTML/CSS/JS/SQL, Markdown→HTML) e confirmadas com o usuário via `AskUserQuestion` (multi-select): **diff de texto**, **conversor de case**, **YAML↔JSON** e **cron → texto legível**. Todas as 4 escolhidas.

## Decisão

- **Diff de texto**: diff por linha, algoritmo LCS (longest common subsequence) escrito à mão — zero dependência nova. Limite de 1000 linhas por texto (a DP de LCS é O(n×m); sem limite um input gigante travaria a aba).
- **Conversor de case**: converte entre camelCase/PascalCase/snake_case/kebab-case/CONSTANT_CASE/Title Case/Sentence case, mostrando todos os 7 formatos ao vivo (sem botão, atualiza a cada tecla) — mesmo padrão de "mostrar todos os formatos de uma vez" já usado no Conversor de cores. Zero dependência nova.
- **YAML ↔ JSON**: usa `js-yaml` (91 versões, 1 dependência, bem estabelecida) — dependência nova, lazy-loaded.
- **Cron → texto legível**: usa `cronstrue` (zero dependências, 224 versões) com locale `pt_BR` importado à parte (`cronstrue/locales/pt_BR.js`) em vez do bundle `cronstrue/i18n` que traz todos os idiomas — confirmado no README da lib que essa é a forma recomendada pra minimizar o tamanho quando só se precisa de 1 locale (~46KB minificado, contra ~130KB do bundle com todos os idiomas). Dependência nova, lazy-loaded.

Todas as 4 registradas em Dev Tools: as duas sem dependência nova (diff, case) entram nos grupos "Texto e tempo"/"Dados" normalmente; as duas com dependência nova (YAML, cron) seguem o mesmo padrão de `React.lazy()` do ADR-041.

## Motivo

### `cronstrue` lança string, não `Error`

Testado antes de escrever o código de tratamento de erro: `toString(expr, { throwExceptionOnParseError: true })` lança uma **string simples** (`"Error: Expression has only 2 parts..."`), não uma instância de `Error` — `error.message` seria `undefined`. Corrigido tratando o `catch` como string e removendo o prefixo `"Error: "` antes de mostrar pro usuário.

### `js-yaml` pode devolver `undefined` sem lançar erro

YAML só de comentários (`# nada aqui`) é sintaticamente válido e `load()` devolve `undefined`, não lança exceção — `JSON.stringify(undefined, null, 2)` também devolve `undefined` (não uma string), o que quebraria o contrato de retorno da função (`{ ok: true; output: string }`). Corrigido checando explicitamente esse caso e devolvendo um erro amigável em vez de propagar `undefined` como se fosse uma conversão bem-sucedida.

### Limite de linhas no diff não é só polimento

A comparação usa uma tabela de programação dinâmica O(n×m) pra achar o LCS — sem limite, dois textos de dezenas de milhares de linhas travariam a aba por vários segundos (ou mais) só alocando a matriz. Limite de 1000 linhas por lado é generoso pra comparar arquivos de config/trechos de código reais e mantém o pior caso responsivo.

## Verificação

12 testes novos de `utils/` (diff: idêntico, linha alterada no meio, linha adicionada no fim, linha removida no início, ambos vazios, limite de linhas; case: várias conversões de entrada/saída; YAML/JSON: as duas direções, YAML inválido, JSON inválido, YAML só-comentário; cron: 3 expressões válidas em português, 2 erros sem o prefixo "Error:") + 9 testes de componente (`DiffTextForm`, `CaseConverterForm`, `YamlJsonForm`, `CronToTextForm`). Suíte completa do frontend: 160 arquivos, 627 testes. `tsc`/lint limpos. Build de produção confirma o code-splitting: `YamlJsonForm` (17.78KB gzip) e `CronToTextForm` (7.92KB gzip) viram chunks próprios carregados sob demanda, fora do bundle principal — `DiffTextForm`/`CaseConverterForm` (zero dependência nova) ficam no bundle principal, junto das demais ferramentas simples de Dev Tools. Testado num navegador real (Playwright): as 4 telas renderizando e funcionando, e o menu "Dev Tools" mostrando os 4 itens novos nos grupos certos ("Texto e tempo": conversor de case, cron→texto, diff de texto; "Dados": YAML↔JSON).

## Consequências

- Dev Tools chega a 19 ferramentas.
- `js-yaml` e `cronstrue` (+ `@types/js-yaml`) somados às dependências do projeto — ambas bem estabelecidas, sem histórico de manutenção problemático.
