# ADR-041 — 5 formatadores em "Dev Tools" (HTML/CSS/JS/SQL + Markdown → HTML)

**Status:** aceito

## Contexto

Item do `SKILL.md` §107.2 — o próprio §106.1 (triagem do primeiro prompt externo, ADR-034) já descrevia "HTML/CSS/JS formatter, SQL formatter, Markdown↔HTML" como parte de Dev Tools, mas o ADR-034 nunca chegou a implementá-los (só os 10 primeiros: JSON, JSON↔CSV, Base64, URL encode, JWT decoder, UUID, hash, regex, timestamp, cores). Um segundo prompt externo (GPT) trazido pelo usuário repetiu o mesmo pedido; a triagem revisada do §107 (depois que o usuário perguntou "conseguiu pegar todas as ideias do prompt" e a resposta honesta foi não) reencontrou esse gap e o marcou como candidato óbvio pra próxima rodada.

## Decisão

5 ferramentas novas em "Dev Tools", novo grupo "Formatadores":

- **Formatador de HTML**, **Formatador de CSS**, **Formatador de JavaScript** — via `js-beautify` (`beautify.html`/`.css`/`.js`), indenta um trecho de código nessas linguagens.
- **Formatador de SQL** — via `sql-formatter`, mesma ideia pra consultas SQL.
- **Markdown → HTML** — via `marked`, converte texto Markdown pro HTML equivalente (mostrado como texto puro, não renderizado na página — ver Motivo).

Diferente do resto do catálogo de Dev Tools (ADR-034, zero dependência nova), estas 5 ferramentas genuinamente exigem uma biblioteca real — formatar/parsear HTML, CSS, JS, SQL e Markdown à mão seria reimplementar um parser de cada linguagem, o oposto do "não reinventar" que o projeto já segue em outras áreas (ex.: `@cantoo/pdf-lib`, ADR-009).

## Motivo

### Três dependências novas, mas todas com um motivo real e único

`js-beautify` (compartilhada por HTML/CSS/JS — um único pacote, 3 ferramentas), `sql-formatter` e `marked` cobrem sintaxes completamente diferentes, sem sobreposição — não dá pra fazer as 3 com 1 biblioteca só, e nenhuma delas tem equivalente nativo no navegador (ao contrário de JSON, que o `JSON.parse`/`stringify` do próprio ADR-034 já resolvia sem dependência).

### Saída do Markdown→HTML mostrada como texto, não renderizada

O HTML gerado a partir do Markdown do usuário nunca é injetado de verdade na página (nada de `dangerouslySetInnerHTML`) — fica só num `<textarea readOnly>`, exatamente como a saída de qualquer outro conversor do site (ex.: JSON↔CSV, ADR-034). Renderizar esse HTML de verdade abriria uma superfície de XSS real (Markdown pode conter HTML bruto, inclusive `<script>`) que exigiria sanitização (`DOMPurify` ou similar) — decisão deliberada de não pagar esse custo/risco quando mostrar como texto já resolve o caso de uso (copiar/baixar o HTML gerado).

### `js-beautify`/`marked` nunca falham; `sql-formatter` falha de verdade

`js-beautify` e `marked` são tolerantes por natureza — não validam sintaxe, só reformatam o que reconhecem (confirmado testando com entrada propositalmente quebrada: nunca lançam exceção). `sql-formatter`, ao contrário, faz parsing real e lança um erro genuíno para SQL sintaticamente inválido — só que a mensagem padrão é um dump gigante de gramática interna do parser, inútil pro usuário. Capturado e trocado por uma mensagem curta e genérica ("SQL inválido — não foi possível formatar."), mesmo padrão de erro amigável do resto do site.

### Lazy loading — achado real medindo o bundle antes de aceitar

Medido com build de produção real, antes e depois (mesma disciplina do ADR-031): as 3 dependências juntas somavam **~116KB gzip** ao bundle principal (203,6KB → 320,0KB) — pesado demais pra pagar em toda visita ao site por causa de 5 ferramentas de nicho num catálogo de quase 80. Corrigido com `React.lazy()` nas 5 (mesmo padrão do Gerador de Pessoas, ADR-031) — bundle principal volta a 204,0KB gzip (diferença de ~0,4KB é só a metadata nova em `tools.ts`); cada formatador vira seu próprio chunk, baixado só quando alguém abre aquela ferramenta específica. `js-beautify` fica num chunk único compartilhado pelas 3 ferramentas que o usam (Vite/Rollup dedupe automático entre múltiplos `import()` dinâmicos) — 25KB gzip. `sql-formatter` sozinho pesa 75,4KB gzip (o mais pesado dos três, por embutir parsers de vários dialetos SQL); `marked`, 14,4KB gzip.

## Verificação

37 testes novos (10 de lógica pura nos 5 utils + testes de componente nos 5 formulários — incluindo o caso de erro amigável do SQL). Suíte completa do frontend: 141 arquivos/543 testes, `tsc`/lint limpos. Verificado num navegador real (Chromium via Playwright) contra um servidor de dev real: as 5 ferramentas testadas de ponta a ponta (HTML/CSS/JS com indentação correta, SQL com cláusulas quebradas em linha própria, Markdown convertendo título+negrito pro HTML esperado).

## Consequências

- `SKILL.md` §107 atualizado — gap entre "descrito em §106.1" e "implementado" fechado.
- Três dependências novas em produção (`js-beautify`, `sql-formatter`, `marked`, todas MIT) — primeira vez desde o ADR-031 que o catálogo de Dev Tools/Utilitários aceita uma dependência de verdade em vez de lógica nativa, com o mesmo cuidado de medir o bundle antes de aceitar.
- Restam do §107.2: calculadora científica, calendário, botão de compartilhar padronizado, home page com "populares" curado à mão. §107.3 (remover fundo de imagem, PDF → Word) continua precisando de pesquisa de viabilidade antes de virar backlog de verdade.
