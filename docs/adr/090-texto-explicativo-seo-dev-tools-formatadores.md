# ADR-090 — Texto explicativo por ferramenta (SEO): Dev Tools, parte 2 (formatadores, regex, cron, diff e Markdown)

**Status:** aceito

## Contexto

Oitava rodada do texto explicativo, e segunda metade de Dev Tools (ADR-089): testador de regex, cron → texto, diff, formatadores de HTML, CSS, JavaScript e SQL, e Markdown → HTML. A lição do ADR-089 (formatador que muda o conteúdo) guiou a conferência. HTML e CSS passaram: `<pre>`, `<textarea>`, elementos inline, `calc()` e `content` saem intactos. Diff e Markdown também estão corretos. Mas apareceram estes problemas:

- **Regex congelava a aba**: a regex rodava na página. Com um padrão catastrófico, como `(a+)+$` contra "aaaa…!", a aba travava sem saída. Medido no Chromium: com 28 letras, a página ficou 5,7 s parada (1 tick de timer em vez de 10). Com 40, o tempo cresce exponencialmente. Num testador de regex, testar esse tipo de padrão é um uso real. Além disso, uma regex que casa em todo caractere montava uma tabela com dezenas de milhares de linhas.
- **SQL**: só o dialeto "sql" padrão era usado. Consultas válidas de PostgreSQL (`::text`, `$1`, `ilike`), MySQL (`@v := 1`) e SQL Server (`top`, `[colchetes]`) davam "SQL inválido".
- **JavaScript com JSX saía quebrado**: `<div className="a">{x}</div>` virava `< div className = "a" > {…} < /div>`.
- **Cron sem aviso das armadilhas**: `0 0 31 2 *` era descrito normalmente, mas nunca roda. `0 0 13 * 5` era descrito como "no dia 13 do mês, e de sexta-feira", e no cron padrão isso roda todo dia 13 **e** toda sexta, não na "sexta-feira 13".
- Erros de regex e de cron em inglês, sem contexto.

## Decisão

- **Regex num Web Worker** (`utils/regexWorker.ts`, chamado por `utils/runRegex.ts`), com limite de 2 s. Passou disso, o worker é encerrado com `terminate()` e a mensagem explica o backtracking catastrófico. É um worker novo por teste, porque depois de encerrado ele não pode ser reaproveitado. Sem `Worker` (jsdom), a regex roda direto na página. O site não tem CSP, então um worker do mesmo domínio não precisa de configuração. A tabela mostra as primeiras 1000 ocorrências e o total. O erro ganha o prefixo "Regex inválida:".
- **SQL com dialeto**: um seletor com Automático (padrão), SQL padrão, PostgreSQL, MySQL/MariaDB, SQL Server, Oracle, SQLite e BigQuery. O automático tenta nessa ordem e mostra "Lido como". **Trava**: fora os espaços, a saída precisa ser igual à entrada; senão o dialeto é descartado. Assim, nenhum dialeto "formata" mudando a consulta.
- **JS**: `e4x: true` no `js-beautify`. O JSX sai intacto, e JS comum, incluindo comparações `a < b && c > d`, sai igual a antes.
- **Cron**: `warnings` com dois avisos.
  - Dia do mês e dia da semana preenchidos juntos ("ou" no cron padrão).
  - Datas impossíveis (31/02, 30/02, dia 31 em meses de 30) ou que só existem em ano bissexto (29/02). Esse aviso só aparece em campos numéricos simples, com listas e intervalos; com `*/`, `L`, `W` ou `#`, não se conclui nada.
  - Erro com o prefixo "Expressão cron inválida:".
- Texto SEO no mesmo molde. As FAQs dizem o que as ferramentas não fazem: os formatadores não validam; não há minificação de CSS; o diff é por linha inteira; o Markdown gera código, não pré-visualização, e HTML embutido passa direto (com orientação de usar DOMPurify ao publicar conteúdo de terceiros); o cron não converte fuso.

## Verificação

- Testes novos que falham no código antigo: 35 dos 53 testes dos arquivos afetados. O tempo limite do worker foi testado com um Worker falso e timers falsos, incluindo o `terminate`. Suíte completa: 1114/1114. `tsc -b` e `oxlint` limpos.
- Build: "95 ferramentas (90 com texto explicativo)", com o worker num arquivo separado (`regexWorker-*.js`).
- nginx real + Playwright:
  - Com `(a+)+$` contra 40 letras, os timers da página seguem rodando (≥ 8 de 10 ticks), e a regex é interrompida em cerca de 2,4 s com a mensagem.
  - Controle positivo: a mesma regex rodando na página travou por 5,7 s.
  - Regex normal funciona pelo worker; SQL PostgreSQL no automático; JSX intacto; aviso do cron; link relacionado navega.
  - `FAQPage` nas 8 páginas; as 8 a 360 px, sem rolagem lateral; nenhum erro de página.

## Consequências

- Dev Tools completa: 90 de 95 ferramentas com texto. Faltam Investidor (4) e Links (1).
- Código que roda expressão ou entrada arbitrária do usuário e pode travar deve ir para um worker com limite de tempo.
