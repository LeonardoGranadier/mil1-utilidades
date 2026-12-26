# ADR-126 — Limite da transcrição e identificação do visitante

**Status:** aceito

## Contexto

Transcrição e legenda usam, em produção, uma API cobrada por minuto de áudio (ADR-021). O ADR-016 deixou para o deploy real a identificação do visitante atrás de um proxy.

## Decisão

- `clientIp` lê `X-Real-IP`, que a borda do Railway preenche no lugar do valor enviado pelo cliente. `X-Forwarded-For` não é usado: o número de intermediários não é garantido. `VisitorThrottlerGuard` aplica isso a todos os limites de requisições.
- Transcrição e legenda somam no mesmo contador: 5 pedidos por hora por visitante (`TRANSCRIPTION_MAX_PER_HOUR`), 60 minutos por áudio e 300 minutos por dia no site (`TRANSCRIPTION_MAX_MINUTES_PER_DAY`). A US$ 0,006 por minuto, o teto fica em torno de US$ 1,80 por dia.
- A duração é medida percorrendo o arquivo, não pelo cabeçalho.
- Contadores no Redis, com validade; o endereço é guardado só como resumo (hash), por uma hora. Redis fora do ar recusa o pedido.
- Pedido recusado por arquivo ilegível, longo demais ou limite diário não gasta um dos 5. Falha na API depois de aceito gasta.

## Consequências

- Pessoas na mesma rede dividem o limite.
- Se a API passar a ficar atrás de outro proxy ou CDN, `X-Real-IP` precisa ser revisto.
- Uma pessoa usando várias redes ainda pode esgotar o total do dia, mas não passar do teto de custo.
