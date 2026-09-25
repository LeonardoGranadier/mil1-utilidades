# ADR-053 — Redesign visual da seção "Ferramentas populares"

**Status:** aceito

## Contexto

O usuário mandou um print da tela no mobile e disse "não gostei do jeito que ficou". Perguntado o que exatamente incomodava (`AskUserQuestion`, múltipla escolha): confirmou os dois problemas mais visíveis no print — cards muito grandes/verticais no mobile (ícone em cima, título embaixo, categoria embaixo, cada card ocupando a largura toda e ficando alto) e visual sem graça (cards brancos lisos, sem nenhum destaque de cor).

## Decisão

- **Card horizontal** em vez de empilhado: ícone à esquerda, título+categoria à direita, uma linha só (com quebra de texto quando o título não cabe, sem cortar com reticências). Reduz a altura de cada card em cerca de 50%.
- **Selo colorido por categoria**: círculo de fundo atrás do ícone (cor translúcida) + a categoria embaixo do título ganha a mesma cor, sólida. Paleta de 9 cores (uma por categoria do site), mapeada só neste componente — não é um campo novo em `tools.ts`, de propósito: é um detalhe visual desta vitrine específica, não uma mudança na estrutura de dados usada em todo o catálogo.
- **Sombra sutil + leve elevação no hover** (`translateY(-1px)`) — antes só tinha borda mudando de cor.
- Grid: `minmax(230px, 1fr)` (era 160px) — cards horizontais precisam de mais largura que os antigos verticais; no mobile normal (~390px) isso já dá 1 coluna (lista compacta), no desktop dá 3-4 colunas.

## Motivo

Puramente visual/UX, sem mudança de conteúdo — mesmas 8 ferramentas curadas à mão (ADR-044), mesmos links. A cor por categoria não existe em nenhum outro lugar do site: decisão deliberada de mantê-la local a este componente (`CATEGORY_ACCENTS` dentro de `PopularToolsSection.tsx`) em vez de adicionar um campo de cor em `Category`/`Tool` — evita inflar a estrutura de dados principal do catálogo por causa de um detalhe estético de uma única seção.

## Verificação

Testes existentes (`PopularToolsSection.spec.tsx`, 2 testes de link/navegação) continuam passando sem alteração — a estrutura semântica (links, texto visível) não mudou, só o CSS e o wrapper visual do ícone/categoria. `tsc`/lint limpos. Verificado num navegador real (Playwright) em dois tamanhos: mobile (390px, 1 coluna, cards baixos) e desktop (1280px, 3 colunas) — confirmado que o texto mais longo ("Converter/comprimir imagem", "Calculadora de porcentagem") quebra em 2 linhas em vez de cortar com reticências (achado do primeiro rascunho, com `text-overflow: ellipsis`, corrigido antes de finalizar).

## Consequências

- Nenhuma mudança de dado/rota/comportamento — só visual.
- Qualquer categoria nova que entrar na lista de "populares" no futuro sem uma cor mapeada em `CATEGORY_ACCENTS` cai num roxo padrão (`DEFAULT_ACCENT`), não quebra nem fica sem estilo.
