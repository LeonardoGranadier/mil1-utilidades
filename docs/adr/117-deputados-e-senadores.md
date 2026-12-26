# ADR-117 — Deputados e senadores

**Status:** aceito

## Decisão

- **Pelo backend, com cache em memória.** A API da Câmara manda o cabeçalho CORS só às vezes (de 0 a 8 em 8 pedidos, conforme a consulta, em 2026-12-26), e os gastos do Senado nunca vêm com ele. As fontes não recebem nada sobre o visitante.
- **O valor pago da cota da Câmara é recalculado.** O campo `valorLiquido` tem o tamanho certo, mas vem negativo na maioria das notas, também no arquivo anual oficial. Usamos o tamanho dele com o sinal do documento, que só é negativo em estorno. "Documento menos glosa" quase serve, mas conta duas vezes as notas repetidas.
- **Conferência:** em 2026-12-26, a regra bateu ao centavo com o total do site da Câmara nos 78 pares de deputado e ano da amostra com gasto na cota.
- **Total incompleto não existe:** se uma página de notas falhar, a consulta inteira falha.
- **Só votações nominais.** As simbólicas não têm voto por pessoa.
- **Neutralidade:** ordem alfabética, sem ranking, comparação ou nota. "Sem voto registrado" não vira "faltou", e a tela explica que "Sim" nem sempre é a favor do projeto.
- **Licença de saúde aparece só como "Licença"**, e fornecedores e CPFs não são mostrados.

## Consequência

Se a Câmara corrigir o sinal do `valorLiquido`, a regra continua certa. A lista só tem quem está em exercício. O Senado é comparável com ele mesmo, não com a Câmara.
