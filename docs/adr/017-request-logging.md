# ADR-017 — Log de requisições HTTP (observabilidade básica)

**Status:** aceito

## Contexto

Terceiro item de V0.5 (SKILL.md §42) implementado nesta sessão. Antes desta decisão, o único log existente era de **falhas** — cada service usa `new Logger(...)` só para logar erros (ex.: `TesseractOcrService`, `PdfService`, `AllExceptionsFilter`). Não havia nenhuma visibilidade sobre requisições bem-sucedidas: sem saber volume de tráfego, quais rotas são mais usadas, nem quanto tempo cada uma leva.

## Decisão

`RequestLoggerMiddleware` (`common/middleware/`), aplicado globalmente via `AppModule.configure()`. Loga `MÉTODO ROTA STATUS DURAÇÃOms` para **toda** requisição (sucesso ou erro), via `response.on('finish', ...)`.

## Motivo

- Mesmo critério dos itens anteriores de V0.5 (Docker, ADR-015; rate limiting, ADR-016): fecha uma lacuna real e presente (zero visibilidade sobre requisições normais), sem exigir infraestrutura nova (Prometheus/Grafana) nem serviço externo (Sentry/Datadog) — ambos exigiriam contas/configuração que não fazem sentido antecipar sem um cenário de produção real.
- **Middleware, não interceptor**: um interceptor global (`APP_INTERCEPTOR`, como o `HeavyJobLimiterInterceptor` do ADR-013) só executa depois dos guards. Uma requisição barrada pelo `ThrottlerGuard` (429, ADR-016) nunca chegaria a um interceptor — e justamente essas são as requisições mais importantes de logar (abuso/tráfego rejeitado). Middleware roda antes de tudo, capturando toda requisição que chega à aplicação.
- **`response.on('finish')`, não medir dentro do handler**: só dispara depois que a resposta já foi enviada de verdade, garantindo o status code final. Ler `response.statusCode` de dentro de um interceptor ou do próprio handler pode capturar um valor ainda não definitivo — o `AllExceptionsFilter` só define o status final depois que a exceção se propaga para fora da cadeia de interceptors.

## Consequências

- Log vai para stdout (via `Logger` padrão do Nest) — sem agregação, sem retenção configurada, sem correlação entre múltiplas requisições relacionadas (sem request ID). Suficiente para desenvolvimento e depuração manual; uma stack de observabilidade de verdade (Prometheus/Grafana, ELK, ou um serviço de APM) continua sendo item separado de V0.5, só quando houver necessidade real de agregação/alertas.
- Testado com um teste unitário (`request-logger.middleware.spec.ts`) simulando o evento `finish` de uma resposta Express via `EventEmitter` — confirma o formato exato da linha de log e que nada é logado se a resposta nunca terminar.
