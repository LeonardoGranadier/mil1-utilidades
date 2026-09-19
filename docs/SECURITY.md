# Segurança

## Uploads
Validar tamanho, MIME, formato e quantidade. Usar nomes internos seguros. Prevenir path traversal. Limpar temporários.

## Processamento
Nunca concatenar entrada bruta em comandos ou FFmpeg. Aplicar timeouts e limites de recursos.

## URLs
Prevenir SSRF, destinos internos perigosos, metadata services, redirects abusivos e ausência de timeout.

## API
Validação, CORS explícito, erros seguros, rate limiting conforme necessidade e autenticação para funções privadas.

## Plataformas
Não implementar bypass de DRM, paywalls, autenticação ou controles técnicos.
