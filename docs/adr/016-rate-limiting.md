# ADR-016 — Rate limiting básico (@nestjs/throttler, sem Redis)

**Status:** aceito

## Contexto

Segundo item de V0.5 (SKILL.md §42, "somente conforme necessidade") implementado nesta sessão, depois do Docker (ADR-015). Escolhido pelo mesmo critério: não exige adivinhar escala/tráfego real de produção. Hoje não existe limite algum por IP em nenhum endpoint — nem no encurtador de links (`POST /api/v1/links`, grava no banco a cada chamada), nem nos endpoints pesados além do cap de concorrência do `HeavyJobLimiterInterceptor` (ADR-013, que limita quantos rodam *ao mesmo tempo*, não quantos um único cliente pode disparar *ao longo do tempo*, um de cada vez).

## Decisão

`@nestjs/throttler`, guard global (`APP_GUARD`) em `app.module.ts`. Store em memória (padrão da biblioteca) — adequado a uma instância única, sem depender de Redis. Limite configurável via `RATE_LIMIT_MAX` (padrão 60 requisições) e `RATE_LIMIT_TTL_SECONDS` (padrão 60 segundos), lidos numa `ThrottlerModule.forRootAsync` (não `forRoot`) para a factory reavaliar `process.env` a cada instanciação — necessário para os testes e2e conseguirem usar um limite baixo isolado, sem afetar os outros testes do mesmo arquivo.

## Motivo

- Fecha uma lacuna real e presente, não hipotética: hoje um único cliente pode chamar qualquer endpoint (inclusive `pdf/merge`, `links`) quantas vezes quiser, sem limite algum.
- Sem Redis: rate limiting distribuído entre múltiplas instâncias exigiria estado compartilhado (Redis, mesmo item ainda pendente de V0.5) — para uma instância única (situação atual), o store em memória do próprio `@nestjs/throttler` é suficiente e não introduz infraestrutura nova, mesmo raciocínio do ADR-013 (limitador de concorrência em processo, sem fila).
- Guard global em vez de decorar rota por rota: mesma filosofia do `HeavyJobLimiterInterceptor` (ADR-013) — mas aqui o padrão é o oposto (protege tudo por padrão, em vez de precisar marcar cada endpoint com `@HeavyJob()`), porque rate limiting faz sentido em qualquer endpoint, não só nos que disparam processo filho.

## Consequências

- `RATE_LIMIT_MAX=60`/`RATE_LIMIT_TTL_SECONDS=60` (1 req/s sustentado, com rajada até 60) é um ponto de partida (SKILL.md §95) — não calibrado com uso real. Ajustar conforme necessidade.
- Store em memória não sobrevive a um restart do processo nem é compartilhado entre múltiplas instâncias — se o projeto crescer para múltiplas instâncias atrás de um load balancer, isso precisa de um store compartilhado (Redis), item ainda pendente de V0.5.
- Identificação do cliente é por IP (`req.ip`, padrão da biblioteca) — atrás de um proxy reverso em produção, precisaria configurar `app.set('trust proxy', ...)` para não tratar todas as requisições como vindas do IP do proxy; fora do escopo desta decisão (sem deploy real ainda).
- Testado com um teste e2e dedicado (`test/app.e2e-spec.ts`, describe "rate limiting"): confirma `200` dentro do limite e `429` ao excedê-lo, usando uma app de teste isolada com `RATE_LIMIT_MAX=3` (não afeta os outros testes do mesmo processo, graças ao `forRootAsync`).
