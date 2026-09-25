# ADR-047 — Cotação de ações e FIIs (versão mínima de "Mil1 Investidor")

**Status:** aceito

## Contexto

O `SKILL.md` §107.5 registrava "Mil1 Investidor" (carteira, watchlist, alertas, dados de mercado ao vivo, IA financeira) como visão de longo prazo, deliberadamente fora do backlog ativo — decisão tomada em conversa direta com o usuário em 2026-09-25, junto com a triagem do segundo prompt externo. No mesmo dia, o usuário voltou a trazer a ideia ("a ideia de colocar uma funcionalidade de investidor ficaria boa no site"). Antes de qualquer código, foi perguntado de novo (`AskUserQuestion`) qual escopo fazia sentido: o módulo completo, um grupo de 3-4 ferramentas de consulta, ou uma única ferramenta pontual. O usuário escolheu a menor opção.

## Decisão

Uma única ferramenta nova — **"Cotação de ações e FIIs"** (Utilitários, grupo "Câmbio e rede") — usuário digita um ticker da B3 (ex.: `PETR4`, `HGLG11`), vê preço atual, variação do dia, mínima/máxima, fechamento anterior e (quando disponível) P/L e LPA.

- **Fonte de dados**: `brapi.dev`, API comunitária focada na B3 — mesmo espírito da BrasilAPI já usada no projeto (ADR-029). Diferente da BrasilAPI/Frankfurter/ipwho.is, exige uma API key própria (plano gratuito real: 15.000 requisições/mês, cotação com até 30min de atraso) — não só os 4 tickers de demonstração que funcionam sem chave nenhuma. Confirmado testando antes de decidir (ver Motivo).
- **Sem carteira, sem conta, sem dado salvo** — é uma consulta pontual e sem estado, igual a CEP/CNPJ/câmbio/IP. Não é o início de "Mil1 Investidor" (que continua parado, §107.5) — é uma ferramenta isolada que compartilha só o tema.
- **API key via header, não via URL** (`Authorization: Bearer`, não `?token=`) — `fetchExternalJson` (compartilhado com câmbio/IP) loga a URL completa em caso de erro; colocar a key na URL a vazaria nos logs do servidor.

## Motivo

### `brapi.dev` verificado de verdade antes de escolher — não assumido pela documentação

Testado com `curl` real antes de decidir usar: sem nenhuma chave, só 4 tickers de demonstração (PETR4/MGLU3/VALE3/ITUB4) respondem — qualquer outro ticker (incluindo FIIs de verdade, ou um ticker inválido) responde `401 Token de autenticação não fornecido`, o que inicialmente pareceu ser uma exigência de chave só pra FIIs. Só ficou claro checando a página de preços da própria brapi.dev que o plano gratuito **com** chave (15.000 requisições/mês, cotação com até 30min de atraso, FIIs com cotação básica) é o caminho real — os 4 tickers sem chave são só demonstração. O usuário criou a conta e gerou a key antes de qualquer código ser escrito.

### Token no header, não na URL — achado revisando o código existente antes de reaproveitá-lo

`fetchExternalJson` (usado por câmbio e IP) já loga a URL completa (`logger.warn`/`logger.error`) em respostas de erro (400/422/5xx) — se o token fosse passado como `?token=...` na URL (como o exemplo mais simples da documentação da brapi.dev sugere), qualquer erro dessa chamada vazaria a key nos logs internos do servidor. Confirmado que a brapi.dev aceita `Authorization: Bearer` como alternativa antes de escolher esse caminho; `fetchExternalJson` ganhou um parâmetro opcional de headers extras (retrocompatível, câmbio/IP continuam sem precisar passar nada).

### Não é o início de "Mil1 Investidor"

Esta ADR resolve uma ferramenta pontual, não reabre a decisão de não perseguir o módulo completo — carteira pessoal, watchlist, alertas e dados salvos do usuário continuam exigindo a mesma conversa sobre fonte de dados/custo/compliance que o §107.5 já registrou como pendente. Se o "Mil1 Investidor" completo for avaliado no futuro, esta ferramenta pode virar a base da futura "página do ativo", mas isso é uma decisão separada, não implícita aqui.

## Verificação

9 testes novos (6 de service, incluindo o teste específico de que a key vai no header e não aparece na URL; 3 de componente, incluindo o caso de FII com `priceEarnings`/`earningsPerShare` ausentes). Suíte completa: backend 225 testes (37 arquivos) + e2e 71 testes (7 arquivos); frontend 584 testes (149 arquivos). `tsc`/lint dos dois lados limpos. Testado contra a API real (não só mockada) com a key de produção do usuário: `PETR4` (ação, com P/L/LPA), `HGLG11` (FII, sem P/L/LPA), ticker mal formatado (`400`) e ticker inexistente (`404`) — os quatro casos confirmados com `curl` direto no backend rodando localmente, e depois de ponta a ponta num navegador real (Chromium via Playwright).

**Achado real, corrigido no mesmo commit**: o primeiro rascunho não tratava logo ausente/quebrado (comum em FIIs menos conhecidos, cujo `logourl` da brapi.dev às vezes não existe de verdade) — o `<img>` aparecia com o ícone de imagem quebrada do navegador. Corrigido com `onError` escondendo a imagem em vez de deixar o navegador mostrar o ícone padrão de erro.

## Consequências

- `docs/API.md`, `docs/DEPLOY.md` e `.env.example` documentam o novo endpoint e a variável `BRAPI_API_KEY` (opcional — sem ela, só essa ferramenta fica indisponível, resto do site sobe normal).
- `fetchExternalJson` (backend/utilities) ganha um parâmetro opcional de headers extras — disponível pra qualquer serviço externo futuro que precise de autenticação, sem quebrar os que não precisam.
- `SKILL.md` §107.5 ("Mil1 Investidor") permanece registrado como visão de longo prazo, fora do backlog ativo — esta ADR não muda esse status, só documenta que uma ferramenta pontual do mesmo tema foi avaliada e implementada separadamente.
