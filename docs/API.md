# API

Prefixo: `/api/v1`.

## Implementado

    GET /api/v1/health

Retorna `{ "status": "ok", "timestamp": "<ISO 8601>" }` com `200 OK`. Sem dependências externas (não consulta banco).

    POST /api/v1/links
    Body: { "url": "https://..." }  (apenas http/https)

Cria um link curto. Retorna `201` com `{ "code", "originalUrl", "createdAt" }`. `400` se a URL for inválida/protocolo não permitido, ou se o body tiver campos além de `url`.

    GET /api/v1/links/:code

Redireciona (`302`) para a URL original e registra o acesso em `link_clicks`. `404` se o código não existir, estiver inativo ou expirado.

## Planejado

Exemplos conceituais: OCR, PDF, transcrição e mídia.

Endpoints documentados no `SKILL.md` são planejamento até existirem no código.

Entradas devem ser validadas. Erros devem ser consistentes. Não expor stack traces/secrets em produção. A API deve ser reutilizável pelo futuro mobile.
