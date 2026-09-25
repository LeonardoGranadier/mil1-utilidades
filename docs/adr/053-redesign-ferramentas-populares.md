# ADR-053 — Redesign visual da seção "Ferramentas populares"

**Status:** aceito

## Contexto

O usuário mandou um print da tela no mobile e disse "não gostei do jeito que ficou". Perguntado o que exatamente incomodava (`AskUserQuestion`, múltipla escolha): confirmou os dois problemas mais visíveis no print — cards muito grandes/verticais no mobile (ícone em cima, título embaixo, categoria embaixo, cada card ocupando a largura toda e ficando alto) e visual sem graça (cards brancos lisos, sem nenhum destaque de cor).

Primeira rodada (selo de cor só no círculo do ícone) ainda foi considerada "simples" pelo usuário. Perguntado de novo qual direção seguir (`AskUserQuestion` com 3 opções) — escolhida "fundo colorido cheio no card" (não só o ícone).

## Decisão

- **Card horizontal** em vez de empilhado: ícone à esquerda, título+categoria à direita, uma linha só (com quebra de texto quando o título não cabe, sem cortar com reticências). Reduz a altura de cada card em cerca de 50%.
- **Card inteiro colorido por categoria** (não só um selo no ícone): fundo translúcido da cor da categoria cobrindo o card todo, ícone dentro de um círculo branco translúcido (contraste contra o fundo colorido), categoria em texto na cor sólida correspondente. Paleta de 9 cores (uma por categoria do site), mapeada só neste componente — não é um campo novo em `tools.ts`, de propósito: é um detalhe visual desta vitrine específica, não uma mudança na estrutura de dados usada em todo o catálogo.
- **Sombra mais forte + elevação maior no hover** (`translateY(-2px)`) — antes só tinha borda mudando de cor.
- Grid: `minmax(230px, 1fr)` (era 160px) — cards horizontais precisam de mais largura que os antigos verticais; no mobile normal (~390px) isso já dá 1 coluna (lista compacta), no desktop dá 3-4 colunas.

## Motivo

Puramente visual/UX, sem mudança de conteúdo — mesmas 8 ferramentas curadas à mão (ADR-044), mesmos links. A cor por categoria não existe em nenhum outro lugar do site: decisão deliberada de mantê-la local a este componente (`CATEGORY_ACCENTS` dentro de `PopularToolsSection.tsx`) em vez de adicionar um campo de cor em `Category`/`Tool` — evita inflar a estrutura de dados principal do catálogo por causa de um detalhe estético de uma única seção.

### Achado real: `rgba()` direto no `background` do card misturou com o fundo escuro por trás, não com um card claro

Primeira tentativa do "fundo colorido cheio": `style={{ background: accent.bg }}` (um `rgba(...)` translúcido) substituindo o `background: var(--surface)` da classe CSS. Resultado, só visível numa captura de tela real: as cores saíram escuras e enlameadas, com o texto quase ilegível — porque a seção "Ferramentas populares" vive na zona cósmica *escura* da home (mesma zona do `.tool-spotlight`, sem card claro por baixo dela), e o `rgba()` translúcido estava compondo com esse fundo escuro, não com um branco. Mesma classe de erro já documentada no ADR-042 (cor pensada pra uma zona clara, usada sem querer numa zona diferente). Corrigido separando em duas camadas: `background-color: var(--surface)` continua na classe CSS (opaca, sempre um card claro por baixo) e o tom da categoria vira `background-image: linear-gradient(accent.bg, accent.bg)` via estilo inline — o gradiente translúcido agora composita sobre o branco do card, não sobre o fundo da página.

## Verificação

Testes existentes (`PopularToolsSection.spec.tsx`, 2 testes de link/navegação) continuam passando sem alteração — a estrutura semântica (links, texto visível) não mudou, só o CSS e o wrapper visual do ícone/categoria. `tsc`/lint limpos. Verificado num navegador real (Playwright) em dois tamanhos, nas duas rodadas: mobile (390px, 1 coluna, cards baixos) e desktop (1280px, 3 colunas) — confirmado que o texto mais longo ("Converter/comprimir imagem", "Calculadora de porcentagem") quebra em 2 linhas em vez de cortar com reticências (achado da primeira rodada), e confirmado visualmente que a correção do `background-image` resultou nas cores pastel pretendidas (verde-água, laranja, rosa etc.), legíveis e vibrantes, não mais escuras/enlameadas.

## Consequências

- Nenhuma mudança de dado/rota/comportamento — só visual.
- Qualquer categoria nova que entrar na lista de "populares" no futuro sem uma cor mapeada em `CATEGORY_ACCENTS` cai num roxo padrão (`DEFAULT_ACCENT`), não quebra nem fica sem estilo.
