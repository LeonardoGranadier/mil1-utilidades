# ADR-023 — Sentry para rastreamento de erros

**Status:** aceito

## Contexto

Item "Monitoramento" do checklist de V1.0 (SKILL.md §44) — hoje só existe log de requisições HTTP (`RequestLoggerMiddleware`, ADR-017), sem rastreamento de erros, uptime ou alertas. Achado concreto que motivou priorizar isso: durante a configuração do primeiro deploy real (ADR-022), um bug genuíno de produção (conexão do Redis sem autenticação, ver changelog) só foi diagnosticado testando manualmente com `curl --max-time` e lendo `railway logs` linha por linha — um rastreador de erros teria mostrado o stack trace exato na hora, sem esse processo manual.

Decisão tomada com o usuário: Sentry (rastreamento de erros) + UptimeRobot (uptime/alertas, configuração externa sem mudança de código, não coberta por este ADR).

## Decisão

`@sentry/nestjs` integrado ao backend:

- `src/instrument.ts`: chama `Sentry.init()` — só quando `SENTRY_DSN` está definida (opcional, sem custo/exigência de conta em dev local). Também carrega o `.env` compartilhado diretamente (via `dotenv`), porque precisa rodar ANTES do `ConfigModule.forRoot()` (exigência do Sentry: `instrument.ts` deve ser o primeiro import de `main.ts`, antes de qualquer outro módulo, para instrumentar automaticamente HTTP/Express).
- `AppModule` importa `SentryModule.forRoot()` (setup padrão do pacote).
- `AllExceptionsFilter` (filtro global já existente) chama `Sentry.captureException(exception)` manualmente, só quando `status >= 500` — não usa o decorator `@SentryExceptionCaptured()` sugerido pela documentação porque ele captura indiscriminadamente tudo que passa pelo `catch()`, incluindo `400`/`404` esperados (validação, recurso não encontrado), que são comportamento normal da API, não erros a investigar.

## Motivo

- **Só reporta o que é de fato inesperado**: um `400` de validação ou um `404` de link não encontrado não é um bug — é a API funcionando como projetada. Reportar isso ao Sentry adicionaria ruído (dificultando ver o que realmente importa) e gastaria cota do plano gratuito à toa. Filtrar por `status >= 500` no próprio `catch()` (em vez de usar `@SentryExceptionCaptured()`, que não distingue isso) resolve isso de forma explícita e testável.
- **Opcional via `SENTRY_DSN`, mesmo padrão do resto do projeto**: nenhuma feature nova deste projeto exige conta/configuração externa pra rodar localmente (mesmo racional de `TRANSCRIPTION_PROVIDER`/`REDIS_URL` etc.) — sem a variável, `Sentry.init()` nunca roda, e as chamadas de `captureException()` no resto do código viram no-ops seguros (comportamento padrão do SDK).
- **`instrument.ts` carrega o `.env` por conta própria**: como precisa ser o primeiro import de `main.ts` (exigência do Sentry para instrumentação automática), ele roda antes do `ConfigModule.forRoot()` (que só carrega o `.env` quando `app.module.ts` é avaliado, alguns imports depois). Sem isso, `process.env.SENTRY_DSN` estaria sempre `undefined` em dev local (mesmo com a variável no `.env`) — só funcionaria em produção (Railway injeta variáveis de ambiente diretamente no processo, sem depender de um arquivo `.env`). Descoberto revisando o próprio código antes de declarar a feature pronta, não em produção.
- **Sem SDK de performance/profiling completo**: `tracesSampleRate: 0.1` (não 1.0) — o objetivo real aqui é rastrear erro, não medir performance; uma fração baixa de tracing ainda dá alguma visibilidade sem gastar cota à toa. `@sentry/profiling-node` (profiling nativo) não foi instalado — complexidade extra (binário nativo) sem necessidade clara agora.

## Consequências

- **Depende de uma conta Sentry e de configurar `SENTRY_DSN` no Railway** (ação do usuário, fora do código) — sem isso, o comportamento de produção é idêntico a hoje (só o log local, sem rastreamento externo).
- **Testado com HTTP/SDK mockado** (`vi.mock('@sentry/nestjs', ...)` em `all-exceptions.filter.spec.ts`) — cobre a lógica de filtro (500 sim, 400/404 não), não uma entrega real a um projeto Sentry de verdade (mesmo racional do ADR-021 para a API da OpenAI: dependência paga/externa não faz parte da suíte automatizada).
- Uptime/alertas (UptimeRobot ou similar) ficam de fora deste ADR — configuração externa pura, sem mudança de código, que o usuário configura diretamente no painel do provedor escolhido.
