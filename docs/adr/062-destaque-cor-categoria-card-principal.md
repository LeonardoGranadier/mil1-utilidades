# ADR-062 — Destaque na cor da categoria no card branco principal de cada ferramenta

**Status:** aceito

## Contexto

Usuário pediu, sem imagem desta vez, pra melhorar "esse quadrado branco" — o grande card branco que envolve toda ferramenta (upload/inputs/resultado). Localizado: vem de uma única regra genérica em `App.css` (`.tool-spotlight > section`), que bate com o elemento raiz de **qualquer** ferramenta do site (confirmado: das 90 ferramentas, 89 renderizam um `<section>` como elemento raiz — só a `InvestorOverview`, a tela de visão geral do Investidor, usa `<div>` e por isso já não tinha esse card branco, de propósito, mesmo desenho da `PopularToolsSection`).

## Decisão

Mesmo padrão de variável CSS já usado no ADR-060/061 (`FileDropZone`), agora pra essa regra ainda mais genérica: `--tool-accent` (borda) e `--tool-glow` (brilho), lidas por `.tool-spotlight > section` com fallback pro cinza neutro de sempre. Definidas na classe raiz de cada ferramenta — que já é exatamente o elemento que essa regra global atinge, então não precisou de nenhuma mudança de estrutura, só adicionar as duas variáveis:

- **56 arquivos individuais** (Utilitários 17, Imagens 9, PDF 11, Áudio/Vídeo 12, Investidor 3, Links 1, mais 3 arquivos compartilhados de Dev Tools/Matemática/Produtividade que cobrem o resto) — maior lote de arquivos tocado numa única ADR até agora, mas cada edição é idêntica (2 linhas, cor já estabelecida por `utils/categoryAccents.ts`).
- `App.css`: borda de 1px virou 2px e o brilho (`box-shadow`) ganhou mais alcance (32px→48px) — **reforço feito na mesma rodada**, sem esperar feedback: a experiência das rodadas anteriores (ADR-053, ADR-061) mostrou que um primeiro valor "sutil" quase sempre precisa de uma segunda rodada pra ficar perceptível; aplicado o mesmo reforço de uma vez.
- Opacidades das variáveis também reforçadas de saída: borda 0,4→0,55, brilho 0,18→0,3 (mesmo valor em todos os 56 arquivos, ajustado via `sed` depois de gerado, não editado arquivo por arquivo).

## Motivo

Diferente do `FileDropZone` (32 usos, 3 categorias), esta regra em `App.css` é ainda mais universal — bate com toda ferramenta do catálogo, incluindo Links e Investidor, que não tinham recebido nenhum destaque de categoria até agora (a StockRankingForm já tinha seu próprio redesign interno, ADR-054, mas o card branco que a envolve continuava neutro). Fechar esse último elemento comum significa que agora não sobra nenhuma "caixa" sem a cor da categoria em lugar nenhum do site.

## Verificação

Diff revisado antes de qualquer teste: exatamente 2 linhas por arquivo nos 56, mais a troca pontual em `App.css`. `tsc`/lint limpos (zero `.tsx` tocado). Suíte completa do frontend sem alteração. Verificado num navegador real em 7 categorias (Links, Dev Tools, Matemática/Finanças, Produtividade, Utilitários, Investidor, PDF) — borda e brilho visíveis e na cor certa em cada uma, incluindo a combinação com o destaque já existente da área de upload (PDF: card externo laranja + zona de arquivo laranja, visual coeso de ponta a ponta).

## Consequências

- **Fecha definitivamente a cobertura do destaque de cor por categoria**: card externo (esta ADR), área de upload onde existir (ADR-060/061), caixa de resultado (ADR-056-059) — as três camadas de toda ferramenta do site agora usam a mesma cor de categoria, em todas as ~90 ferramentas.
- Uma ferramenta nova só precisa definir `--tool-accent`/`--tool-glow` (e, se usar `FileDropZone`, também `--file-drop-*`) na própria classe raiz pra herdar tudo automaticamente — nenhuma mudança em `App.css` ou nos componentes compartilhados é necessária.
