# ADR-135 — Carregamento mais rápido no celular

- **Status:** aceito
- **Data:** 2026-12-27

## Contexto

Em um celular intermediário com 4G lento, a primeira visita levava cerca de 3 segundos até dar para usar uma ferramenta. O arquivo principal tinha 306 KB comprimidos: as telas de 93 ferramentas e os textos de ajuda das 160 iam para todo visitante. O texto de ajuda aparecia antes da ferramenta e era empurrado por ela.

## Decisão

- **Toda ferramenta é baixada só quando aberta** (`utils/lazyTool.ts`). Substitui a regra dos ADR-031/041/052, que deixava sob demanda só as pesadas. O principal ficou com 109 KB.
- **Textos de ajuda divididos por categoria** (`src/seo/`). `seoContent.ts` junta todos só para o build e os testes.
- **Cada página já aponta os arquivos da sua ferramenta** (`modulepreload`, gerado por `prerender-seo.mjs` a partir do manifesto do Vite). Sem isso o navegador só descobriria a ferramenta depois de executar o arquivo principal.
- **O texto pronto fica na tela até a ferramenta chegar**, por no máximo 1,5 segundo, e é trocado de uma vez. Dentro do site, o texto de ajuda espera a ferramenta.
- **Aviso com botão de recarregar** se uma ferramenta não baixar (`ToolErrorBoundary`), em vez de o site inteiro ficar vazio.
- **Cache no nginx:** 1 ano para `/assets`, que tem o código do conteúdo no nome; 7 dias para imagens; o resto é conferido a cada visita. Respostas de erro nunca são guardadas.
- **Logo em WebP de 144 px** (3 KB), no lugar do PNG de 512 px (59 KB), que era cópia do ícone do aplicativo.

## Consequências

- Ferramenta nova: uma linha com `lazyTool` em `tools.ts`, no mesmo formato das outras, e o texto em `src/seo/<categoria>.ts`. O build para com erro se o formato mudar.
- O modo offline continua: o service worker guarda os arquivos das ferramentas na primeira visita, menos os pesados de sempre.
- Imagem trocada com o mesmo nome pode levar até 7 dias para aparecer a quem já visitou o site. Se for urgente, mudar o nome.
