# ADR-127 — Inglês nas telas restantes de Dev Tools e correções nos conversores

**Status:** aceito

## Contexto

As 19 telas de Dev Tools eram as últimas só em português. Ao traduzi-las, testes com entradas reais mostraram resultados errados sem aviso.

## Decisão

- Os textos ficam em cada tela, como nas rodadas anteriores (ADR-119). As mensagens dos utilitários continuam em português na origem e são traduzidas ao mostrar, em `utils/devToolsMessages.ts`: a regex roda em um Web Worker, sem acesso ao idioma do site. Um teste lê os utilitários e falha se uma mensagem ficar sem tradução.
- Data com barras segue o idioma: dd/mm/aaaa em português, mm/dd/aaaa em inglês. A data lida aparece no resultado, em inglês com o mês por extenso.
- Na dúvida, o conversor recusa ou avisa em vez de perder dados:
  - CSV: aspas no meio de um campo são texto; aspas sem fechar e coluna repetida são recusadas; uma primeira coluna sem nome é mantida.
  - JSON → CSV e JWT mantêm todos os dígitos dos números. YAML ↔ JSON avisa quando um inteiro foi arredondado.
  - YAML com vários documentos vira uma lista, e o erro diz a linha.
  - Cron: `*/2` no dia não recebe mais o aviso de "qualquer um dos dois".
- Editar a entrada apaga o resultado antigo, como no gerador de hash (ADR-089).

## Consequências

- Todas as telas de ferramenta existem em português e inglês.
- Detalhes de erro do navegador e das bibliotecas (JSON, regex, cron) continuam em inglês nos dois idiomas.
- Manter os dígitos no JSON → CSV depende de `JSON.rawJSON`; navegador antigo arredonda como antes.
