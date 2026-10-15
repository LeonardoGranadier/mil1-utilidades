# ADR-072 — "Baixar vídeo por link" em destaque na home + tema Matrix (chuva digital)

**Status:** aceito (concluído em 3 etapas)

## Contexto

O dono do projeto pediu duas coisas: (1) que a ferramenta de baixar vídeo (ADR-070/071) seja a primeira coisa que chama atenção ao entrar no site, e (2) trocar o visual do site inteiro para um tema "Matrix" / chuva digital (Digital Rain), substituindo o tema "cósmico" (fundo de estrelas, vidro escuro com cor por categoria, ADR-053 a 062). Decisões travadas com `AskUserQuestion` antes de implementar:

1. **Formulário usável direto na home** (não só um banner com link, nem voltar a abrir a home direto numa ferramenta): o catálogo do ADR-063 continua embaixo.
2. **Matrix puro, tudo verde**: as cores por categoria (`categoryAccents.ts`) deixam de ser usadas para diferenciar categorias; ícones emoji continuam coloridos.
3. **Formulários também escuros** (antes eram cards claros sobre o fundo escuro, ver comentário em `index.css`).

São ~72 arquivos CSS com ~587 cores fixas, então o tema é feito em etapas, cada uma testada e commitada separadamente.

## Decisão

### Etapa 1: destaque na home

`AllToolsDirectory` renderiza `<DownloadFromUrlForm />` logo abaixo do hero, dentro de uma `<section className="tool-spotlight home-featured-tool">`. Reaproveitar `.tool-spotlight` faz o formulário herdar o mesmo card e o mesmo estilo de campos/botões da página da própria ferramenta (App.css), sem duplicar CSS. O título usa `h2` (o `h1` da página continua sendo "Mil1 Utilidades"). Textos novos em `utils/i18n.ts` (`home.featuredTitle`/`featuredSubtitle`, PT e EN). O card da ferramenta continua no catálogo, em Áudio e vídeo.

A home e a página da ferramenta nunca aparecem ao mesmo tempo, então o `id="download-url"` do formulário continua único na página.

### Etapa 2: base do tema (fundo, variáveis, layout)

- **`components/MatrixRain`**: `<canvas>` fixo atrás da página (z-index -1, opacidade 0.4) no lugar de `.cosmic-bg` e dos mascotes-estrela das laterais (removidos: não combinam com o tema). Katakana de meia largura + dígitos, ~20 quadros/s (não 60, economiza CPU/bateria), `requestAnimationFrame` (o navegador pausa sozinho com a aba em segundo plano). Com `prefers-reduced-motion: reduce` desenha um quadro parado. No celular, ignora `resize` que só muda um pouco a altura (barra de endereço ao rolar), senão o canvas seria apagado a cada rolagem. As gotas já começam espalhadas pela tela (começando acima dela, os primeiros segundos ficavam vazios).
- **Variáveis em `index.css`**: `--matrix-green` `#00ff41`, `--text`/`--text-h`/`--text-muted` em verdes claros, `--bg` preto, `--surface` preto-esverdeado translúcido, `--border` verde translúcido, `--accent` = verde, `--on-accent` (texto escuro sobre botão verde), `--font-mono`. `color-scheme: dark`. h1–h3 em monoespaçado.
- **`categoryAccents.ts`**: todas as categorias = `MATRIX_GREEN`. O mapa continua existindo para dar pra voltar a diferenciar uma categoria mudando uma linha.
- **CSS de layout** (`App.css` e `components/*.css`, menos `FileDropZone`, que é da etapa 3): a paleta antiga era pequena (~30 cores), trocada por mapeamento direto para as variáveis (branco → `--text-h`, lilases → `--text`/`--text-muted`, roxos escuros → preto/`--surface-2`, `rgba(255,255,255,a)` → `rgba(0,255,65,a)`). Vermelho de erro e amarelo de favorito mantidos (têm significado). Texto sobre botão verde passa a ser escuro (`--on-accent`).
- `.tool-spotlight > section` passa a ter borda/brilho verdes fixos, ignorando o `--tool-accent` que cada formulário ainda define com a cor antiga da categoria.
- Fonte mono nos rótulos do menu, mas **não** dentro dos menus suspensos (a mono é mais larga).
- **Bug antigo corrigido junto**: os menus suspensos abriam centralizados na categoria e os de Imagens/PDF já saíam pela esquerda da tela em 1366px (medido também no commit anterior ao tema: -133px). `keepDropdownOnScreen` (App.tsx) mede a posição ao abrir e desloca via `--dropdown-shift`.

O logo (raio roxo, `logo-mark.png`) não foi alterado: é a marca, não parte do tema.

### Etapa 3: formulários escuros

- **61 CSS de formulário + `FileDropZone`**: mesmo mapeamento por script, só fora de comentários. As ~10 cores de categoria (`rgba` azul/laranja/âmbar/rosa/...) viram verde; vermelho de erro `#c0392b` (contraste ~3,6:1 no preto, abaixo dos 4,5:1 do WCAG AA) vira `#ff6b6b`; verdes escuros de "sucesso" viram `--matrix-green`; cinzas viram `--border`/`--text-muted`. Texto sobre fundo verde (dia de hoje no calendário, teclas de operação da calculadora, botão de salvar, botão da FileDropZone) passa a usar `--on-accent`.
- **Mantidos de propósito**: fundo branco do QR Code, do código de barras e dos logos de ações (precisam de fundo claro para serem lidos), texto branco sobre as amostras da paleta de cores, xadrez cinza de transparência do "remover fundo" e os três botões coloridos do terminal das Dev Tools.
- **`InvestorOverview`**: as 3 cores dos cards estavam nos dados (`.tsx`), não no CSS; trocadas por `MATRIX_GREEN`.
- **Regra global de campos** em `index.css` dentro de `:where()` (especificidade zero, a regra de qualquer formulário continua vencendo): com `color-scheme: dark`, o navegador pintava de cinza os `textarea`/`number`/`date`/`password` que nenhum CSS estilizava (achado nos prints das 91 ferramentas). Também `accent-color` verde para checkbox/radio/range, e `type='password'` incluído na regra de campos grandes do `.tool-spotlight` (Proteger/Desbloquear PDF apareciam como uma faixa fina).
- **Erro do próprio mapeamento, achado nos prints de resultado e corrigido**: `#d4d4e0` era cor de *texto* no terminal das Dev Tools (não de borda) e tinha virado `var(--border)`, deixando o JSON formatado e o diff quase invisíveis.
- `theme-color` (index.html) e `theme_color`/`background_color` do manifesto PWA: `#000000`.

## Verificação (etapa 1)

- `tsc` e `oxlint` limpos; suíte completa do frontend 705/705 (teste novo em `AllToolsDirectory.spec.tsx`).
- Playwright em 1366px e 390px: formulário no topo da home, sem rolagem horizontal.

## Verificação (etapa 2)

- `tsc` e `oxlint` limpos; suíte 707/707 (`MatrixRain.spec.tsx` novo; `categoryAccents.spec.ts` atualizado).
- Playwright 1366px e 390px: chuva visível atrás de home/catálogo/ferramenta, sem rolagem horizontal; menu do celular legível; todos os 8 menus suspensos medidos dentro da tela (antes: Imagens -133px, PDF -57px).
- `reducedMotion: 'reduce'` no Playwright: dois `toDataURL()` do canvas com 600ms de intervalo são iguais (parado); sem a preferência, diferentes (animando).

## Verificação (etapa 3)

- `tsc`, `oxlint` limpos; suíte 707/707; `npm run build` completo (inclui o prerender de SEO: 91 ferramentas + home).
- Prints das **91 ferramentas** (Playwright, em folhas de contato) revisados um a um, em estado vazio; e estados de resultado/erro de ferramentas que rodam no navegador (JSON formatado e inválido, CPF válido/inválido, diff, paleta, senha, QR Code). Celular (390px): home, 404 e calculadora sem rolagem horizontal.

## Consequências

- O site deixa de diferenciar categorias por cor; o mapa em `categoryAccents.ts` continua existindo se isso for desejado de volta.
- Cada formulário ainda define `--tool-accent`/`--tool-glow` (agora verdes); o card ignora essas variáveis. Removê-las dos ~60 CSS é limpeza possível, sem efeito visual.
- Alguns comentários antigos ainda citam as cores anteriores de categoria (ex.: "Dev Tools é #a78bfa"), intencionalmente não alterados pelo script.
