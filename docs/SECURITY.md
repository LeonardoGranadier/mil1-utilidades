# Segurança

## Uploads
Validar tamanho, MIME, formato e quantidade. Usar nomes internos seguros. Prevenir path traversal. Limpar temporários.

**Revisado (2026-09-19):** tamanho (`MaxFileSizeValidator` por tipo), MIME/formato (assinatura binária real, nunca extensão/Content-Type — `common/validators/`), quantidade (`MAX_MERGE_FILES`), nomes internos (`originalname` nunca vira caminho de arquivo; temporários usam `randomUUID()` em `os.tmpdir()` — ADR-010/012), limpeza (`try/finally` + `unlink`). OK, nenhuma ação necessária.

## Processamento
Nunca concatenar entrada bruta em comandos ou FFmpeg. Aplicar timeouts e limites de recursos.

**Revisado (2026-09-19):** todo `spawn()` usa lista fixa de argumentos, nunca string de shell (Tesseract, FFmpeg, Ghostscript, poppler, whisper-cli). Timeout e limite de saída por operação desde o início; limite de concorrência em processo adicionado depois (ADR-013). OK, nenhuma ação necessária.

## URLs
Prevenir SSRF, destinos internos perigosos, metadata services, redirects abusivos e ausência de timeout.

**Revisado (2026-09-19):** encontrado e corrigido — o encurtador de links só validava protocolo, não bloqueava alvos internos/privados (ADR-018). "Redirects abusivos" (phishing/conteúdo malicioso) fica como trabalho futuro (SKILL.md §45, "denúncias") — é moderação de conteúdo, não um problema de rede.

## API
Validação, CORS explícito, erros seguros, rate limiting conforme necessidade e autenticação para funções privadas.

**Revisado (2026-09-19):** validação (`ValidationPipe` global), CORS explícito (`enableCors` com `FRONTEND_URL`), erros seguros (`AllExceptionsFilter`, sem stack trace), rate limiting (ADR-016). Autenticação para funções privadas: não se aplica ainda — não existem funções privadas (contas/login são V0.6, ainda não implementado). OK, nenhuma ação necessária.

## Plataformas
Não implementar bypass de DRM, paywalls, autenticação ou controles técnicos.

**Revisado (2026-09-19):** nenhuma funcionalidade do tipo existe no código. OK.
