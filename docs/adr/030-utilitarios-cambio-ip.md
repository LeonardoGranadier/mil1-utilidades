# ADR-030 — Terceira leva da categoria "Utilitários": Conversor de Moedas e Localizador de IP

**Status:** aceito

## Contexto

Continuação dos ADR-028/029 — terceiro dos 4 grupos escolhidos pelo usuário. Estes dois foram deixados pra depois dos anteriores de propósito porque exigiam decidir qual provedor externo usar (diferente das ferramentas 100% locais do ADR-028 e das do ADR-029, que já tinham a BrasilAPI como escolha natural — nenhuma cobre câmbio internacional nem geolocalização de IP).

## Decisão

- **Câmbio**: **Frankfurter** (`frankfurter.dev`, dados do Banco Central Europeu — projeto open source, gratuito, sem chave). Endpoint: `GET /v1/latest?amount={valor}&from={de}&to={para}`.
- **Localizador de IP**: **ipwho.is** (gratuito, sem chave, HTTPS, CORS liberado).
- Mesmo padrão arquitetural do ADR-029: proxy pelo backend (`UtilitiesModule`, mesmo módulo — não um novo), não chamado direto do frontend, pelo mesmo motivo de antes (o dado já sai do usuário pra um terceiro de qualquer jeito; proxy mantém consistência arquitetural com o resto do projeto).
- `GET /api/v1/utilities/cambio/:de/:para?valor=100` e `GET /api/v1/utilities/ip/:ip`.
- Novo `external-api.client.ts` (não reaproveita `brasil-api.client.ts`, que é específico da BrasilAPI) — wrapper genérico com o mesmo princípio (timeout, User-Agent identificável, nunca expor erro externo ao cliente) usado pelos dois provedores novos.
- Lista de moedas (29, as mesmas que o Frankfurter cobre) hardcoded no frontend com nome em português — evita uma chamada de rede só pra popular um `<select>` de opções que quase nunca mudam.

## Motivo

### Câmbio: por que Frankfurter em vez da própria BrasilAPI (que já tem um endpoint de câmbio)

A BrasilAPI tem `GET /cambio/v1/cotacao/{moeda}/{data}` (dados do Banco Central do Brasil, PTAX) — testado antes de decidir. Descartado por 3 limitações reais: (1) só 10 moedas, insuficiente pra um "conversor de moedas" genérico; (2) só converte **para BRL**, não entre duas moedas estrangeiras quaisquer; (3) exige uma **data exata** (não "hoje") — finais de semana/feriados não têm cotação, o que tornaria a experiência "digite uma data que funcione" em vez de "converta agora". O Frankfurter cobre 29 moedas, qualquer par entre elas, sempre com a cotação mais recente disponível, com `amount` já escalando o valor no próprio servidor deles.

### Frankfurter v1 está marcado "deprecated", mas a v2 não é um substituto pronto

A resposta da v1 vem com um header `deprecation` apontando pra v2. Testado antes de trocar: a v2 tem contrato bem diferente — não aceita `symbols` nem `amount` (`422 unknown parameter`), e sem filtro devolveria as ~170 moedas de uma vez, exigindo filtrar e escalar o valor no nosso lado. A v1 continua respondendo normalmente (a data de deprecation já passou há meses, sem sinal de desligamento forçado) — decisão: usar v1 por enquanto, reavaliar se ela realmente sair do ar.

### IP: por que ipwho.is e não ip-api.com

`ip-api.com` é conhecido/citado com frequência, mas o plano gratuito só serve **HTTP**, não HTTPS — inutilizável a partir de um site servido em HTTPS (mixed content, bloqueado pelo navegador). `ipwho.is` serve HTTPS de graça, sem cadastro.

### Achado real: ipwho.is sinaliza erro de um jeito diferente da BrasilAPI

A BrasilAPI usa status HTTP normal (`400`/`404`) pra erro. `ipwho.is` **sempre responde `200`**, mesmo quando a consulta falha (IP reservado/privado, formato inválido) — o único jeito de saber é checar `{ "success": false, "message": "..." }` no corpo. `external-api.client.ts` só cobre erros de status HTTP (o que já serve pro Frankfurter); `UtilitiesService.getIpLocation()` confere `success` depois de receber a resposta, e só então decide se foi erro. Sem essa checagem extra, uma consulta de IP privado (`192.168.x.x`) teria devolvido `200` com um objeto de localização vazio/nulo, em vez do erro claro que o usuário precisa ver.

## Consequências

- **Nenhuma variável de ambiente nova**, mesmo padrão do ADR-029.
- **Formato de resposta bruto do câmbio repassado quase sem tradução** (`{ amount, base, date, rates: { X: valor } }`) — diferente de CEP/CNPJ/FIPE, que têm um formato próprio nosso; aqui não havia necessidade real de reformatar, o formato do Frankfurter já é direto o suficiente.
- Categoria "Utilitários" ganha um 4º grupo ("Câmbio e rede") — 11 ferramentas agora.
- Resta 1 grupo da lista original: Gerador de Pessoas (dados fictícios) — ADR separado.
