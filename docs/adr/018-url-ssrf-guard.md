# ADR-018 — Bloquear alvos internos/privados no encurtador de links

**Status:** aceito

## Contexto

Primeira revisão de segurança dedicada contra `docs/SECURITY.md` nesta sessão (item do checklist do CLAUDE.md — "revise segurança" depois de mudanças — nunca feito como passo próprio até agora; decisões pontuais de segurança foram tomadas ao longo do desenvolvimento, mas não uma checagem sistemática seção por seção).

`docs/SECURITY.md`, seção "URLs": *"Prevenir SSRF, destinos internos perigosos, metadata services, redirects abusivos e ausência de timeout."* O encurtador de links (`POST /api/v1/links`, `CreateShortLinkDto`) só validava o protocolo (`http`/`https`, via `@IsUrl`) — nada impedia encurtar um link para `http://169.254.169.254/latest/meta-data/` (metadata de cloud), `http://localhost/`, ou qualquer IP de rede privada.

## Decisão

`isBlockedRedirectTarget(url)` (`modules/links/validate-redirect-target.ts`), chamada em `LinksService.create()` antes de qualquer acesso ao banco — `BadRequestException` se o alvo for `localhost` ou um IP literal (v4/v6) em faixa de loopback, privada, link-local (inclui metadata de cloud) ou unspecified.

## Motivo

- O encurtador não busca a URL no próprio servidor — só redireciona (`302`). O risco não é SSRF direto contra o Mil1 Utilidades, é indireto: um link curto pode ser usado como intermediário para levar outro sistema (scanner, bot de preview de link, proxy corporativo) que segue o redirect de dentro de uma rede confiável a acessar um alvo interno/serviço de metadata — exatamente o cenário que `docs/SECURITY.md` nomeia.
- **Sem resolução de DNS de propósito**: checar só hostnames que já são um IP literal evita introduzir uma chamada de rede síncrona no fluxo de criação do link — o que introduziria a própria "ausência de timeout" que `docs/SECURITY.md` pede evitar, na tentativa de resolver outra coisa da mesma lista. Consequência aceita: um domínio público que resolve para um IP interno (DNS rebinding) não é pego por esta checagem no momento da criação.
- "Redirects abusivos" (phishing/conteúdo malicioso) não é resolvido por esta decisão — isso é um problema de moderação de conteúdo, não de rede, e já está listado como trabalho futuro em SKILL.md §45 ("denúncias"), fora do escopo desta correção pontual.

## Consequências

- Resíduo conhecido: DNS rebinding (domínio público que resolve para IP interno) não é bloqueado — mitigação completa exigiria resolver e checar o IP no momento de cada redirect (`GET /links/:code`), não só na criação, e ainda assim colide com o objetivo de não adicionar uma chamada de rede síncrona extra a um caminho que hoje é só leitura de banco + redirect. Considerar isso se o produto crescer a ponto de esse vetor específico importar.
- Alguns provedores de VPN/CDN legítimos usam ranges que parecem privados em contextos específicos — não é o caso comum, aceito como trade-off.
- Testado com 8 casos unitários (`validate-redirect-target.spec.ts`) cobrindo IPv4/IPv6 privado, loopback, link-local, metadata de cloud, e casos que NÃO devem ser bloqueados (IP público que só "parece" privado em um octeto, ex.: `172.32.x.x`). Teste e2e confirma o `400` real via `POST /api/v1/links`.
