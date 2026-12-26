# ADR-094 — Cabeçalhos de segurança HTTP na API e no frontend

**Status:** aceito

## Contexto

O `securityheaders.com` deu nota **F** para `https://www.mil1utilidades.com.br/`. A nota mede só uma coisa: se a resposta HTTP traz cabeçalhos de segurança. Não testa código, não testa falha de aplicação, não testa plugin.

Varrendo o repositório, a explicação era simples e não tinha relação com o que o site faz:

| Onde | Situação encontrada |
|---|---|
| `frontend/nginx.conf` | Nenhum cabeçalho de segurança. O único `add_header` era o `Content-Type` do manifest |
| `backend/src/main.ts` | Nenhum cabeçalho de resposta — a API `api.mil1utilidades.com.br` também tirava F |
| `docs/SECURITY.md` | Revisava uploads, SSRF, segredos e processamento; nenhuma linha sobre cabeçalhos |
| `frontend/index.html` | Sem `<meta name="referrer">` |

O TLS em si está correto: os dois domínios são servidos pelo Railway com HTTPS automático (nota de 2026-09-21 em `docs/SECURITY.md`). O problema é a camada de resposta, não o transporte.

Consequência real, sem exagero: o que falta são instruções ao **navegador do visitante**. Sem `X-Frame-Options`/`frame-ancestors`, a página pode ser embutida em iframe alheio (clickjacking). Sem `nosniff`, o navegador pode executar como script um arquivo cujo tipo ele "adivinhou". Sem `Referrer-Policy`, a URL interna vaza para sites de terceiros. Sem `Permissions-Policy`, outra origem pode pedir câmera/microfone ao navegador do visitante. Sem HSTS, a primeira visita ainda pode ser sequestrada por HTTP antes do redirect.

## Decisão

### API (`backend`)

Middleware `SecurityHeadersMiddleware` (`common/middleware/`), registrado em `AppModule` **antes** do `RequestLoggerMiddleware`:

| Cabeçalho | Valor | Por quê |
|---|---|---|
| `Strict-Transport-Security` | `max-age=300` | memoriza HTTPS por 5 min; curto de propósito (ver abaixo) |
| `X-Content-Type-Options` | `nosniff` | impede execução por tipo adivinhado |
| `X-Frame-Options` | `DENY` | API não deve ser enquadrada |
| `Referrer-Policy` | `no-referrer` | não vaza origem da API |
| `Permissions-Policy` | `camera=(), microphone=(), geolocation=()` | API não usa nenhum |
| `Content-Security-Policy` | `default-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'` | resposta é JSON; negar tudo não quebra consumo |

Middleware e não interceptor pelo mesmo motivo do ADR-017: precisa valer também em 401, 400 e 429 — justamente as respostas que um atacante provoca de propósito.

A CSP da API pode ser estrita (`default-src 'none'`) porque ela não serve HTML nem script. No **frontend** isso seria falso: a CSP estrita exige inventário de todas as origens (bundle, `api.`, login Google, wasm do zxing, onnxruntime) e escrita no chute deixaria o site em branco.

### Frontend (`frontend/nginx.conf`)

Bloco a aplicar no `server {}` que já existe, sem tocar no resto:

```nginx
# `always` é obrigatório: sem ele o nginx omite os cabeçalhos em 4xx/5xx.
add_header Strict-Transport-Security "max-age=300" always;
add_header X-Content-Type-Options "nosniff" always;
add_header X-Frame-Options "SAMEORIGIN" always;
add_header Referrer-Policy "strict-origin-when-cross-origin" always;
add_header Permissions-Policy "camera=(self), geolocation=(self), microphone=()" always;
add_header Content-Security-Policy "frame-ancestors 'self'; base-uri 'self'; object-src 'none'; form-action 'self'" always;
```

Dois pontos que não são detalhe:

- **`camera=(self)`, nunca `camera=()`**: o leitor de QR code e de código de barras usa `getUserMedia` (`QrCodeReaderForm.tsx`, com `facingMode: 'environment'` — ADR-084/087). Copiar `camera=()` de tutorial desliga as duas ferramentas.
- **`geolocation=(self)`, nunca `geolocation=()`** (mudou em 2026-12-26): "O que tem perto de mim" usa a localização, com clique e permissão (ADR-107).
- **CSP limitada a diretivas que não dependem de origem de script**: `frame-ancestors`, `base-uri`, `object-src` e `form-action` não quebram bundle, API, login Google, wasm nem `onnxruntime`. `script-src`/`default-src` estritos exigem inventário das origens e devem começar em `Content-Security-Policy-Report-Only` (só reporta), promovendo para bloqueio depois de duas semanas sem violação.

### HSTS curto no começo

`max-age=300` (5 minutos), e não um ano: o navegador grava o domínio e passa a **recusar** HTTP; não há como desfazer isso do lado de quem já visitou. Com um ano, um certificado quebrado deixa visitantes recorrentes sem acesso. Subir para `31536000` só depois de confirmar `www.` e `api.` estáveis. `includeSubDomains` fica de fora até todo subdomínio ter TLS válido — hoje não há inventário.

### Aplicado no frontend em 2026-12-26

O bloco acima ficou só no papel até esta data. Na aplicação, o `location` do manifest trocou `add_header Content-Type` por `default_type`: no nginx, qualquer `add_header` dentro de um `location` descarta todos os do `server`. O teste `nginxHeaders.spec.ts` trava essa regra e as permissões de câmera e localização.

## Verificação

- Teste unitário do middleware: os seis cabeçalhos definidos e `next()` chamado; e um teste que trava HSTS longo (`31536000`/`includeSubDomains`) antes do TLS estar confirmado.
- Resultado do `securityheaders.com` **depois** do deploy: ainda pendente — a nota só muda depois que as duas configurações (API e nginx) estiverem publicadas.
- O que a nota **não** comprova: nada sobre SQL injection, upload, SSRF ou dependências. Esses continuam cobertos pelas outras seções de `docs/SECURITY.md`.

## Consequências

- Cabeçalho novo no nginx precisa ser adicionado **também** na API (e vice-versa); são dois servidores diferentes.
- O bloco do nginx é a única correção de cabeçalho no frontend: o `nginx.conf` é a fonte, não há plugin/CDN no caminho.
- `securityheaders.com` e `ssllabs.com` devem ser reexecutados depois do deploy, com a data registrada em `docs/SECURITY.md`.
