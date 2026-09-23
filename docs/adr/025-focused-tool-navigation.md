# ADR-025 — Navegação por ferramenta em destaque (abas de categoria + ferramenta)

**Status:** aceito

## Contexto

O usuário mostrou o layout do Evernote (`evernote.com/pt-br/ai-transcribe/audio-to-text`) como referência: uma barra de abas escolhe a ferramenta, e só ela aparece em um card grande e focado (ícone, título, subtítulo, ação central), em vez de uma lista longa com tudo visível de uma vez. Pediu pra adaptar esse padrão às 12 ferramentas do Mil1 Utilidades, descrevendo como um "virada de chave" no estilo do projeto.

A página até aqui (desde a categorização em `App.tsx`, sessão anterior) era uma rolagem longa com 4 seções (`Links`, `Imagens`, `PDF`, `Áudio e vídeo`) e os 12 formulários todos empilhados e visíveis ao mesmo tempo, com navegação por âncora (`#pdf`, `#audio-video`, ...) rolando até a seção.

Duas decisões de estrutura foram levantadas com o usuário antes de implementar (`AskUserQuestion`):

1. Como caber 12 ferramentas (PDF sozinho tem 6) numa barra de abas: **duas camadas — categoria em cima, ferramenta da categoria embaixo** (opção escolhida), em vez de uma barra única com as 12 ou do modelo híbrido (categorias por rolagem, abas só dentro de cada uma).
2. Ao trocar de aba, se a URL deveria mudar (linkável, funciona com o botão voltar) ou só trocar visualmente em memória: **a URL muda** (opção escolhida), via hash (`#categoria/ferramenta`).

## Decisão

- **`frontend/src/tools.ts`** (novo): registro central dos 12 componentes de formulário, agrupados em 4 categorias, cada ferramenta com `id`, `label` (texto da aba), `icon` (emoji) e `subtitle` (uma linha, mostrada acima do card). Única fonte de verdade tanto pros metadados quanto pra `Component` renderizado — `App.tsx` não importa mais nenhum formulário diretamente.
- **`frontend/src/App.tsx`**: reescrito. Em vez de renderizar as 4 seções com os 12 formulários empilhados, mantém só:
  - `.category-nav`: 4 abas (Links/Imagens/PDF/Áudio e vídeo), sempre visível.
  - `.tool-subnav`: abas das ferramentas da categoria ativa — **só renderiza se a categoria tiver mais de 1 ferramenta** (Links e Imagens têm só uma cada, então não ganham essa segunda barra).
  - `.tool-spotlight`: card único com a ferramenta ativa — ícone, subtítulo, e o componente do formulário **exatamente como já existia**, sem nenhuma alteração nos 12 arquivos de formulário.
  - Roteamento por hash: `href="#categoria/ferramenta"` em cada aba (âncora real, sem `preventDefault`/JS de navegação) + `window.addEventListener('hashchange', ...)` pra atualizar o estado. `parseHash()` valida o hash contra o registro e cai no primeiro item (`links/encurtar`) se inválido/vazio.
  - `key={activeTool.id}` no `.tool-spotlight`: força o React a remontar o formulário ao trocar de ferramenta, limpando estado de sucesso/erro/arquivo selecionado de uma ferramenta anterior.
- **`frontend/src/App.css`**: `.category-nav`/`.tool-subnav` sticky empilhadas (a segunda logo abaixo da primeira), com estado `.active` (fundo `var(--accent)`) pra indicar a aba selecionada — que não existia na navegação por âncora anterior. `.tool-spotlight > section`/`> section > h3` herdam o estilo de card claro que antes vivia em `.tool-group > section` (mesmas variáveis `--surface`/`--border`/`--text-h`), só que agora o `<h3>` de cada formulário fica maior e centralizado, funcionando como o título "grande" do card em destaque.
- **`frontend/src/index.css`**: sem mudança adicional nesta ADR (o tema fixo claro-nos-cards/escuro-no-fundo já vinha do fundo cósmico, ADR anterior sem número próprio — ver commit "Estende o fundo cósmico pra página inteira").

## Motivo

- **Baixo risco pros 12 formulários**: nenhum dos componentes em `features/*` foi tocado. Cada um já tinha teste isolado (`*.spec.tsx`) que renderiza o componente sozinho, sem depender de `App.tsx` — confirmado antes de implementar que não existe `App.spec.tsx` nem teste que espere vários formulários simultâneos na tela.
- **Duas camadas em vez de uma lista plana de 12**: replica o "uma coisa de cada vez" do Evernote sem esconder a categorização que já fazia sentido pro catálogo de ferramentas (e evita uma barra de 12 abas quebrando em várias linhas o tempo todo).
- **Hash em vez de router**: dá URL linkável e botão voltar funcionando (ex. compartilhar `mil1utilidades.com.br/#pdf/comprimir` direto) sem adicionar `react-router` ou qualquer dependência nova — o app inteiro continua uma SPA de arquivo único.
- **Escopo desta ADR é só a navegação**, não o redesenho do miolo de cada formulário: o Evernote usa uma zona grande de arrastar-e-soltar como ação central, enquanto nossos 12 formulários continuam com o layout compacto (input inline + botão) que já tinham. Ficou combinado com o usuário que esse reskin interno, se quiser, é uma etapa separada, ferramenta por ferramenta.

## Consequências

- **Só uma ferramenta visível por vez** — quem antes rolava a página pra comparar/usar duas ferramentas em sequência agora precisa trocar de aba entre elas (perde o "tudo numa tela só", ganha foco).
- **Two-tier nav** significa mais um nível de clique pra chegar numa ferramenta específica dentro de PDF/Áudio e vídeo (categoria → ferramenta), contra rolar direto até a seção antes.
- **`tools.ts` é a nova fonte única de verdade**: adicionar uma 13ª ferramenta no futuro significa só criar o componente de formulário e registrar uma entrada em `tools.ts` — `App.tsx` não precisa mudar.
- **Título duplo dentro do card**: cada formulário já renderiza seu próprio `<h3>` (ex. "Comprimir PDF") — o `.tool-spotlight` não repete esse texto em outro elemento, só adiciona ícone + subtítulo acima dele. Evita duplicar a mesma string em `tools.ts` (`label`) e num heading próprio do wrapper.
- **Miolo de cada formulário segue com o visual anterior** (compacto, sem a "zona de arrastar-e-soltar" grande do Evernote) — combinado como próxima etapa opcional, não incluída aqui.

## Revisão (mesmo dia) — reskin do miolo dos formulários

O usuário pediu a etapa que tinha ficado combinada como opcional: "queria algo mais parecido com o Evernote" — não só a navegação, mas o visual de cada formulário em si (zona grande de escolher/arrastar arquivo, botão de ação em destaque).

- **`frontend/src/components/FileDropZone.tsx`** (novo componente compartilhado): usado pelos 11 formulários que recebem arquivo (todos exceto o encurtador de links). Ícone + botão "Escolher um arquivo"/"Escolher arquivos" + texto "ou arraste e solte aqui", dentro de uma área tracejada grande. Tecnicamente, o `<input type="file">` nativo cobre a área inteira (`position: absolute`, `opacity: 0`, via **inline style** — não classe CSS, de propósito: evita qualquer disputa de especificidade contra os seletores `input[type='file']` que já existiam nos 11 CSS de formulário antigos, sem precisar apagar nenhum deles). Arrastar um arquivo direto para um `<input type="file">` já funciona nativamente em todo navegador moderno (o navegador atribui a `input.files` e dispara `change` sozinho) — os handlers de `onDragEnter`/`onDragLeave` no componente só existem para alternar a classe `.dragging` (realce visual da borda), não para processar o arquivo.
- **Os 11 formulários**: cada um trocou seu antigo `<label className="sr-only">` + `<input type="file">` pelo `<FileDropZone>`, mantendo exatamente o mesmo `id`, o mesmo texto de rótulo (agora prop `srLabel`) e o mesmo `onChange` (`(event) => setFile(event.target.files?.[0] ?? null)` ou equivalente) — só a casca visual mudou, a lógica de estado de cada formulário não foi tocada. Isso é por que os 60 testes existentes (que buscam o input pelo rótulo acessível via `getByLabelText`) continuaram passando sem nenhuma alteração nos arquivos `*.spec.tsx`.
- **`frontend/src/App.css`**: novas regras genéricas `.tool-spotlight section form` (empilha os campos verticalmente, com espaçamento) e `.tool-spotlight section form input[type='text'|'url'], select` / `button[type='submit']` (largura cheia, botão de ação em destaque) — por especificidade, vencem as regras antigas de layout em linha de cada um dos 12 CSS de formulário sem precisar apagá-las (elas ficam inertes, não conflitam com nada).
- **`frontend/src/features/links/LinkShortenerForm`**: única ferramenta sem arquivo (recebe uma URL) — não usa `FileDropZone`; em vez disso, o campo de URL ganhou fonte e padding maiores, mesma ideia de "uma ação grande e óbvia" adaptada ao que a ferramenta realmente recebe.

Verificado: build/lint/60 testes passando (nenhuma regressão); conferido visualmente (Playwright, instalação transiente) em 6 ferramentas diferentes — arquivo único, múltiplos arquivos, arquivo+select, arquivo+texto, e a exceção sem arquivo — incluindo o estado visual de "arrastando" (`.dragging`) e sem rolagem horizontal em 320px/375px.

## Revisão (mesmo dia) — menu suspenso ao passar o mouse (estilo Udemy)

O usuário mostrou um print do menu de categorias da Udemy (barra de categorias no topo; ao passar o mouse numa delas, um menu escuro com as subcategorias aparece embaixo, com uma seta apontando pra categoria) e pediu pra aplicar esse padrão de "menu aninhado" na `.tool-subnav` (a segunda barra, com as ferramentas de cada categoria) — que até então ficava **sempre visível** assim que uma categoria com mais de uma ferramenta era selecionada, em vez de aparecer só ao interagir.

- **`frontend/src/hooks/useHoverCapable.ts`** (novo): `window.matchMedia('(hover: hover) and (pointer: fine)')` — detecta se o dispositivo tem mouse de verdade. Decisão: o menu suspenso só existe em telas com hover real; em toque (`hover: none`), a `.tool-subnav` estática de antes continua exatamente como estava (tocar a categoria já navega pra primeira ferramenta, e a barra com as outras ferramentas daquela categoria fica sempre visível logo abaixo) — evita todo o problema clássico de "hover" não existir em telas de toque, sem precisar reimplementar um toggle por toque.
- **`frontend/src/App.tsx`**: cada aba de categoria agora é um `<div className="category-nav-item">` (`position: relative`) contendo a âncora + (condicionalmente) um `.category-dropdown`. Abre com `onMouseEnter`/`onFocus` (mouse e teclado), fecha com `onMouseLeave`/`onBlur` — mas com um **atraso de 150ms** antes de fechar (`DROPDOWN_CLOSE_DELAY_MS`): sem isso, o pequeno espaço vazio entre a aba e o menu (usado pra caber a setinha visual) conta como "o mouse saiu" e fecha o menu antes do usuário conseguir alcançá-lo — técnica padrão em qualquer mega menu de produção. Clicar num item do menu (ou na própria aba) fecha na hora, sem esperar o atraso.
- **`frontend/src/App.css`**: `.category-dropdown` é `position: absolute` (não empurra o restante da página ao abrir, ao contrário da barra estática anterior), centralizado sob a aba que abriu, com a mesma pequena seta (`::before` rotacionado 45°) do print da Udemy.
- Categoria com uma ferramenta só (Links, Imagens) nunca ganha menu suspenso — não faria sentido com uma opção só, mesmo comportamento de antes da `.tool-subnav`.

Verificado com Playwright, dois contextos de navegador diferentes: um desktop (sem toque, `matchMedia` confirma `hover: true`) — menu abre ao passar o mouse numa categoria diferente da ativa, sem navegar; clicar num item do menu navega e fecha na hora; afastar o mouse fecha depois do atraso; categoria de ferramenta única nunca abre menu — e um contexto touch/mobile 375px (`hasTouch: true`, `matchMedia` confirma `hover: false`) — confirma que o menu suspenso nunca aparece e a barra estática antiga assume o lugar dele, sem rolagem horizontal.

## Revisão (mesmo dia) — cabeçalho compacto e volta à barra sempre visível (remove o menu por hover)

Usuário trouxe um prompt bem específico ("atua como desenvolvedor front-end sênior...") pedindo pra recriar o header/navegação inspirado num mockup próprio no estilo Evernote/Udemy: cabeçalho compacto (logo + status + GitHub, sem hero grande), categorias em texto simples com sublinhado na ativa (sem pílula), e uma barra de ferramentas **sempre visível** abaixo (ícone + texto, hover = fundo arredondado suave, ativa = "card" em destaque), atualizada **ao clicar** na categoria — não ao passar o mouse.

Antes de implementar, perguntado e confirmado com o usuário:
1. **Escopo**: só a navegação (mantendo o fundo cósmico escuro, as estrelas e os mascotes) — não uma migração do site inteiro pro visual claro do mockup. Cores adaptadas pro tema escuro (translúcido, não branco puro).
2. **"Sobre nós" e seletor de idioma** do mockup: **de fora** — não existe página "Sobre" nem troca de idioma implementada; um link que não faz nada seria pior que não ter o link.

Isso **substitui o menu suspenso por hover da revisão anterior** (que replicava o print do Udemy mostrado antes) — o novo mockup do usuário é explícito: a barra de ferramentas fica sempre visível e reage a clique, não a `mouseenter`. Removido por completo: `frontend/src/hooks/useHoverCapable.ts`, o estado `openCategoryId`/temporizador de fechamento, e `.category-dropdown` — simplifica a navegação (funciona igual em mouse e toque, sem os dois comportamentos paralelos de antes).

- **`frontend/src/App.tsx`**: `<header>` deixou de ser o hero grande centralizado (h1 gigante + tagline + status) — vira `.site-header`, uma barra compacta com logo (`M1` num quadrado roxo) + "Mil1 Utilidades" à esquerda, status da API + link do GitHub à direita. `.category-nav` volta a ser só links de texto simples (sem o wrapper `.category-nav-item` nem o dropdown). `.tool-subnav` volta a renderizar incondicionalmente (antes só aparecia se a categoria tivesse mais de uma ferramenta OU em dispositivo sem hover) — agora sempre mostra as ferramentas da categoria ativa, cada uma com o ícone de `tools.ts`.
- **`frontend/src/App.css`**: `.category-nav a` sem borda/pílula — texto simples, `border-bottom` de 2px transparente que vira `var(--accent)` na ativa (sublinhado, não fundo colorido). `.tool-subnav a` ganha `display:inline-flex` (ícone + texto), hover com fundo translúcido leve (`rgba(255,255,255,0.08)`) e ativa com fundo `var(--accent)` + sombra suave — a versão "escura" do card branco com sombra do mockup original. As duas barras continuam full-bleed e sticky (decisão da revisão anterior, essa parte não mudou).

Verificado: build/lint/60 testes passando; a tagline geral ("Ferramentas rápidas...") saiu do cabeçalho — cada ferramenta já mostra seu próprio subtítulo acima do card, então a frase genérica não fazia falta. Conferido visualmente com Playwright: clicar numa categoria troca a barra de ferramentas na hora (sem recarregar, testado nas 4 categorias, incluindo os 6 itens de PDF todos visíveis ao mesmo tempo — sem precisar de hover), e sem rolagem horizontal em 320px/375px (link do GitHub escondido abaixo de 400px pra não apertar o cabeçalho).

## Revisão (2026-09-23) — menu suspenso volta, agora em colunas agrupadas (estilo iLovePDF), motivado pelo catálogo crescendo

Usuário trouxe referências novas (iLovePDF: categoria com clique abrindo um menu em colunas rotuladas; Gmail: barra lateral) pedindo pra reorganizar a navegação com visual mais "aninhado"/profissional, no contexto de planejar a adição de 6 ferramentas novas (ver `CHANGELOG.md` — HEIC→imagem, marca d'água, numeração de páginas, proteger/desbloquear PDF, girar páginas). Com essas 6, o PDF passa de 6 para 11 ferramentas — a barra sempre-visível de pílulas da revisão anterior ficaria comprida demais.

**Decisão tomada com o usuário antes de implementar**: entre os dois modelos de referência, recomendei e ele confirmou o **iLovePDF** (categoria → clique → menu suspenso) em vez do **Gmail** (barra lateral) — a barra lateral é uma mudança estrutural de página inteira (conteúdo desloca, precisa de menu recolhível/hambúrguer no mobile), risco e esforço bem maiores pra um site testado extensivamente em telas de 320-375px a sessão toda, sem ganho claro pra um catálogo de 4 categorias.

Isso **traz de volta o menu suspenso** removido na revisão anterior — mas dessa vez **ao clicar, não ao passar o mouse** (a revisão anterior tinha decidido explicitamente por clique, e essa parte não mudou), e com um formato novo: colunas rotuladas dentro do menu, não uma lista simples.

- **`frontend/src/tools.ts`**: `Category` ganha um campo opcional `groups?: ToolGroup[]` (`{ label, toolIds }[]`) — só PDF define grupos por enquanto ("Juntar/dividir", "Converter", "Comprimir"); as outras categorias continuam sem grupo (o menu delas vira uma coluna única sem rótulo, igual antes).
- **`frontend/src/App.tsx`**: categoria com 1 ferramenta continua sendo um link direto (sem menu, como sempre foi). Categoria com mais de uma vira um `<button>` que abre/fecha `.category-dropdown` — fecha ao clicar fora (listener de `mousedown` no documento, comparado contra um `ref` da nav), ao apertar Esc, ou ao escolher uma ferramenta. `categoryColumns()` (nova função pura) converte os `groups` da categoria em colunas prontas pra renderizar, com fallback pra uma coluna única quando a categoria não define grupos.
- **`frontend/src/App.css`**: `.category-dropdown` cresce pra caber várias colunas lado a lado (`max-width: min(92vw, 640px)`, antes `420px`), empilha em coluna única abaixo de 480px. Botão da categoria reaproveita o mesmo visual de texto+sublinhado que os links de categoria de 1 ferramenta já tinham (tem que desfazer o estilo global de botão roxo em pílula do `index.css`).

Verificado: build/lint/60 testes passando. Playwright confirmou: categoria de 1 ferramenta continua link direto sem menu; PDF abre com as 3 colunas certas ("Juntar/dividir", "Converter", "Comprimir") e as 6 ferramentas nos grupos certos; Áudio e vídeo (sem grupo definido) abre como lista única sem rótulo; clicar numa ferramenta navega e fecha o menu; clicar fora fecha; Esc fecha; sem rolagem horizontal em 375px com o menu aberto.
