# ADR-056 — Visual "janela de terminal" nas caixas de resultado do Dev Tools

**Status:** aceito

## Contexto

Continuação do ADR-055: o usuário pediu o visual "tecnológico" em todas as caixas do site, incluindo as caixas de resultado *dentro* de cada ferramenta — que vivem em card **claro**, onde o vidro escuro do ADR-053/055 não se aplica sem quebrar contraste (mesma lição do ADR-042). Proposto ao usuário (e aceito) fazer essa parte como uma rodada própria: desenhar um visual "tech" pensado pra zona clara, aplicar primeiro no CSS compartilhado do Dev Tools (`devtools-shared.css`, 19 ferramentas de uma vez) como prévia, antes de estender pras outras categorias.

## Decisão

**Janela de terminal opaca** para `.devtools-form .result` — a caixa que já existia em todas as 19 ferramentas de Dev Tools (JSON, formatadores, conversores, diff, regex etc.):

- Fundo escuro opaco (`#1a1b26`) com sombra e borda sutil — diferente do vidro do ADR-053/055 (translúcido + blur), este é **100% opaco**: nunca precisa competir com nada por trás, por isso funciona dentro do card claro sem repetir o erro de contraste do ADR-042.
- Barra de título falsa no topo (3 "botões" coloridos, como uma janela de terminal/editor de código de verdade) via `::before` — nenhuma mudança de JSX em nenhuma das 19 ferramentas, só CSS.
- Texto, tabelas, parágrafos e o diff de texto (ADR-051) recoloridos pra contraste em fundo escuro (branco/cinza claro, bordas de tabela claras, cores do diff ajustadas de verde/vermelho escuro pra verde/vermelho mais claro).

Levantados antes de decidir todos os tipos de conteúdo que já vivem dentro de `.result` nas 19 ferramentas (`textarea`, `table`, `p`/`strong`, `pre.diff-output`, swatch de cor) pra garantir que o novo estilo cobre todos, não só o caso mais comum (textarea).

## Motivo

Reaproveitar o CSS compartilhado (`devtools-shared.css`) em vez de editar 19 componentes é o que torna viável cobrir "todas as caixas do site" sem uma tarefa gigantesca por ferramenta — toda ferramenta de Dev Tools automaticamente ganha o visual novo trocando um arquivo só. Esse é o modelo a repetir nas próximas categorias que tiverem CSS compartilhado; onde não tiver (a maioria das outras categorias tem CSS por componente), vai exigir edição arquivo por arquivo.

## Verificação

Nenhum teste quebrou — mudança é só CSS, nenhuma estrutura semântica alterada, TSC/lint limpos (zero arquivo `.tsx` tocado). Verificado num navegador real (Playwright) em 5 ferramentas cobrindo todos os tipos de conteúdo de `.result`: `json-formatter` (textarea com JSON formatado), `case-converter` (tabela), `color-converter` (parágrafos + swatch), `diff-texto` (o `pre.diff-output` do ADR-051, cores de diff recalibradas pra fundo escuro), `regex-tester` (tabela de ocorrências) — todos legíveis e com o visual de terminal consistente.

## Consequências

- Todas as 19 ferramentas de Dev Tools ganham o visual novo automaticamente, sem qualquer edição individual.
- Próximo passo (fora desta ADR): estender o mesmo espírito visual (ainda a definir se é o mesmo CSS reaproveitado, ou um ajuste por categoria) pras demais categorias com caixa de resultado — a maioria não compartilha CSS entre ferramentas, exigindo trabalho arquivo por arquivo.
- Se uma ferramenta nova de Dev Tools no futuro colocar conteúdo diferente dentro de `.result` (ex.: uma imagem, um gráfico), vai herdar o fundo escuro automaticamente — checar contraste do conteúdo novo contra `#1a1b26` antes de assumir que já "funciona sozinho".
