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

    POST /api/v1/images/upload
    multipart/form-data, campo "file"

Valida e recebe uma imagem (JPEG/PNG/WebP). Retorna `201` com `{ "originalName", "sizeBytes", "detectedType" }`. `400` se o conteúdo real do arquivo não corresponder a um desses formatos (detecção por assinatura binária, não por extensão/Content-Type), se faltar o arquivo, ou se o campo do formulário tiver nome errado. `413` se exceder 10MB. Arquivo fica só em memória durante a requisição — não persiste em disco. Ainda não processa a imagem (OCR é a próxima etapa planejada).

## Planejado

Exemplos conceituais: OCR (processamento da imagem já recebida acima), PDF, transcrição e mídia.

Endpoints documentados no `SKILL.md` são planejamento até existirem no código.

Entradas devem ser validadas. Erros devem ser consistentes. Não expor stack traces/secrets em produção. A API deve ser reutilizável pelo futuro mobile.
