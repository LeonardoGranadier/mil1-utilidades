# ADR-072 — "Baixar vídeo por link" em destaque na home + tema Matrix (chuva digital)

**Status:** aceito (em andamento, por etapas)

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

## Verificação (etapa 1)

- `tsc` e `oxlint` limpos; suíte completa do frontend 705/705 (teste novo em `AllToolsDirectory.spec.tsx`).
- Playwright em 1366px e 390px: formulário no topo da home, sem rolagem horizontal.
