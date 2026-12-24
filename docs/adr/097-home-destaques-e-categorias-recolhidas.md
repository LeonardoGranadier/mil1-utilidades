# ADR-097 — Home com destaques e categorias recolhidas no celular

**Status:** aceito

## Contexto

Com 102 ferramentas em uma coluna, a home no celular (390 px) tinha 13,6 telas de rolagem.

## Decisão

- **Destaques:** 8 ferramentas logo abaixo da busca, em curadoria manual (`utils/highlightIds.ts`). O título não diz "mais usadas" porque o site não mede uso, por privacidade (ADR-024). O baixador de vídeo fica de fora: já aparece grande na home (ADR-072).
- **Categorias recolhidas até 720 px:** cada uma mostra a quantidade de ferramentas e abre com um toque. O título é um botão com `aria-expanded`. No computador, tudo continua aberto.
- **Memória só durante a visita:** quem abre uma ferramenta e volta encontra as categorias como deixou. Nada é gravado no aparelho.

## Consequência

No celular, os cards de uma categoria fechada não existem na página, então a busca do navegador ("localizar na página") não os encontra. A busca do site encontra. O sitemap não depende da home.
