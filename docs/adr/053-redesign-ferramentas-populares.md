# ADR-053 — Redesign visual da seção "Ferramentas populares"

**Status:** aceito

## Contexto

O usuário mandou um print da tela no mobile e disse "não gostei do jeito que ficou". Perguntado o que exatamente incomodava (`AskUserQuestion`, múltipla escolha): confirmou os dois problemas mais visíveis no print — cards muito grandes/verticais no mobile (ícone em cima, título embaixo, categoria embaixo, cada card ocupando a largura toda e ficando alto) e visual sem graça (cards brancos lisos, sem nenhum destaque de cor).

Primeira rodada (selo de cor só no círculo do ícone) ainda foi considerada "simples" pelo usuário. Perguntado de novo qual direção seguir (`AskUserQuestion` com 3 opções) — escolhida "fundo colorido cheio no card" (não só o ícone).

Segunda rodada (fundo colorido cheio, cards claros) ainda foi considerada "genérica" — usuário pediu algo "tecnológico e bem realista" e mais uma ferramenta na vitrine. Oferecido mandar uma referência visual (mesmo padrão que funcionou no ADR-050) — usuário preferiu que eu tentasse de novo com meu próprio critério. Confirmado à parte que "mais uma funcionalidade" era um 9º card na vitrine, não um recurso novo dentro da seção nem uma ferramenta nova no site.

## Decisão (terceira rodada — visual final)

- **Cards "vidro escuro"**: fundo semi-transparente (`rgba(255,255,255,0.05)`) + `backdrop-filter: blur`, borda e brilho (`box-shadow`) na cor da categoria, texto branco — desenhado desde o início pra zona cósmica escura em que a seção realmente vive (mesma zona do `.tool-spotlight`), em vez de um card claro competindo visualmente com o fundo escuro por trás.
- **Categoria como "tag" de código**: fonte monoespaçada, maiúscula, na cor da categoria — reforça o visual "tecnológico" pedido.
- **Ícone num selo quadrado** (não mais círculo) com fundo e borda na cor da categoria — mais "chip"/"tech badge" que orgânico.
- **9ª ferramenta**: "Remover fundo de imagem" (ADR-052) — a única ferramenta de IA do catálogo, escolhida de propósito por reforçar o tema "tecnológico" da seção.
- Corrigido de passagem: o `<h2>` da seção usava `var(--text-h)` (quase preto, pensado pra zona clara) sobre o fundo escuro — baixo contraste, quase ilegível. Trocado por `#fff`, mesma convenção do `.tool-spotlight-title`.

## Decisão (rodadas anteriores, mantidas como histórico)

- **Card horizontal** em vez de empilhado: ícone à esquerda, título+categoria à direita, uma linha só (com quebra de texto quando o título não cabe, sem cortar com reticências). Reduz a altura de cada card em cerca de 50%.
- **Card inteiro colorido por categoria** (não só um selo no ícone): fundo translúcido da cor da categoria cobrindo o card todo, ícone dentro de um círculo branco translúcido (contraste contra o fundo colorido), categoria em texto na cor sólida correspondente. Paleta de 9 cores (uma por categoria do site), mapeada só neste componente — não é um campo novo em `tools.ts`, de propósito: é um detalhe visual desta vitrine específica, não uma mudança na estrutura de dados usada em todo o catálogo.
- **Sombra mais forte + elevação maior no hover** (`translateY(-2px)`) — antes só tinha borda mudando de cor.
- Grid: `minmax(230px, 1fr)` (era 160px) — cards horizontais precisam de mais largura que os antigos verticais; no mobile normal (~390px) isso já dá 1 coluna (lista compacta), no desktop dá 3-4 colunas.

## Motivo

Puramente visual/UX — a única mudança de conteúdo em 3 rodadas foi a 9ª ferramenta. A cor por categoria não existe em nenhum outro lugar do site: decisão deliberada de mantê-la local a este componente (`CATEGORY_ACCENTS` dentro de `PopularToolsSection.tsx`) em vez de adicionar um campo de cor em `Category`/`Tool` — evita inflar a estrutura de dados principal do catálogo por causa de um detalhe estético de uma única seção.

### Achado real (2ª rodada, superado pela 3ª): `rgba()` direto no `background` do card misturou com o fundo escuro por trás

Na tentativa de "fundo colorido cheio" com cards *claros*: `style={{ background: accent.bg }}` (um `rgba(...)` translúcido) substituindo o `background: var(--surface)` da classe CSS. Resultado, só visível numa captura de tela real: as cores saíram escuras e enlameadas, com o texto quase ilegível — porque a seção vive na zona cósmica *escura* da home, e o `rgba()` translúcido compunha com esse fundo escuro, não com um branco. Mesma classe de erro do ADR-042. Corrigido na hora com duas camadas (base opaca + gradiente por cima) — mas a **3ª rodada tornou essa correção desnecessária**: desenhando os cards para serem *escuros* desde o início (vidro sobre o fundo escuro, não card claro sobre fundo escuro), a cor da categoria nunca precisa competir com nada por baixo — ela só define borda/brilho/texto, nunca uma área de fundo grande o bastante pra "sujar".

### Achado real (3ª rodada): título da seção com baixo contraste, existia desde a criação (ADR-044)

`.popular-tools h2 { color: var(--text-h) }` — quase preto, o token certo pra texto sobre *card claro*, errado pra esta seção que sempre viveu sobre o fundo escuro da home. Não tinha sido notado nas rodadas anteriores porque a atenção estava nos cards, não no título. Corrigido pra `#fff`, mesma convenção do `.tool-spotlight-title` (App.css).

## Verificação

Testes existentes (`PopularToolsSection.spec.tsx`) continuam cobrindo a estrutura semântica (links, texto visível, navegação) — ganharam 1 asserção nova pro link da 9ª ferramenta. `tsc`/lint limpos. Verificado num navegador real (Playwright) nas 3 rodadas, em mobile (390px) e desktop (1280px) — confirmado visualmente em cada uma: quebra de texto em 2 linhas em vez de cortar (1ª rodada), cores pastel corretas depois da correção de camadas (2ª rodada), e o visual final "vidro escuro com brilho neon" com as 9 ferramentas, título legível e a nova ferramenta de IA em destaque (3ª rodada).

## Consequências

- Nenhuma mudança de dado/rota/comportamento além da 9ª ferramenta na curadoria.
- Qualquer categoria nova que entrar na lista de "populares" no futuro sem uma cor mapeada em `CATEGORY_ACCENTS` cai num roxo padrão (`DEFAULT_ACCENT`), não quebra nem fica sem estilo.
- `backdrop-filter` (usado pro efeito de vidro) tem suporte amplo em navegadores modernos (Chrome/Edge/Safari/Firefox atuais); sem ele, o card ainda funciona, só sem o desfoque do fundo atrás — degradação graciosa, não uma quebra visual.
