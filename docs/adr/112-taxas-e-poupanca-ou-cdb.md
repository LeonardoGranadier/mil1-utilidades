# ADR-112 — Taxas do dia e Poupança ou CDB

**Status:** aceito

## Decisão

- **Séries do Banco Central (SGS) direto do navegador:** Selic meta (432), CDI anual (4389), poupança do mês (195), IPCA de 12 meses (13522) e PTAX de venda (1). Expectativas pelo boletim Focus (Olinda).
- **A Selic é pedida até a data de hoje.** A série 432 já traz datas futuras, até a próxima reunião do Copom.
- **Cada taxa falha sozinha.** Uma série fora do ar não esconde as outras.
- **O CDB rende uma porcentagem do CDI de cada dia útil**, com 252 por ano (21 por mês).
- **Imposto pela tabela regressiva** (Lei 11.033/2004): 22,5%, 20%, 17,5% e 15%. O prazo em dias é estimado em 365/12 por mês.
- **LCI e LCA ficam fora.** A Lei 15.588/2026 passou a cobrar 5% das aplicações feitas a partir de 2027.
- **Sem recomendar investimento:** a tela diz qual rende mais naquela simulação, com as taxas paradas.

## Consequência

Uma mudança na tabela do imposto ou na regra da poupança exige ajuste em `utils/savings.ts` e no texto da ferramenta.
