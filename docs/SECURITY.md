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

## Cabeçalhos HTTP
Enviar ao navegador as instruções de segurança que ele não recebe por padrão: HSTS, `nosniff`, anti-clickjacking, `Referrer-Policy`, `Permissions-Policy` e CSP.

**Revisado (ADR-094):** o `securityheaders.com` dava **F** em `https://www.mil1utilidades.com.br/`. Causa: nenhum cabeçalho de segurança em `frontend/nginx.conf` e nenhum na API — não era falha de código, e o TLS do Railway já estava correto. Corrigido na API com o `SecurityHeadersMiddleware` (seis cabeçalhos, CSP `default-src 'none'` porque só devolve JSON). **Ainda pendente no frontend:** o bloco `add_header` do `frontend/nginx.conf` está especificado no ADR-094 e não foi aplicado — enquanto não for, o domínio do site continua sem nota. Dois cuidados registrados lá: `camera=(self)` (o leitor de QR code e de código de barras usa `getUserMedia` — ADR-084/087, `camera=()` quebraria as duas ferramentas) e HSTS com `max-age=300` até `www.` e `api.` estarem confirmados, porque o navegador memoriza o domínio e não há como desfazer do lado do visitante. A CSP estrita com `script-src`/`default-src` fica em `Report-Only` antes de bloquear: exige inventário de origens (bundle, `api.`, login Google, wasm do zxing, onnxruntime) e no chute deixaria o site em branco.


## Plataformas
Não implementar bypass de DRM, paywalls, autenticação ou controles técnicos.

**Revisado (2026-09-19):** nenhuma funcionalidade do tipo existe no código. OK. **Reconfirmado (2026-09-21):** usuário perguntou sobre um "baixador" genérico de YouTube/Instagram/Facebook — recusado por violar esta mesma regra (contornar controles técnicos, ToS de terceiros, risco de direitos autorais). Nada implementado.

**Revisado (2026-10-09, ADR-070, superado pelo ADR-071 no mesmo dia):** entrou um download por link, com recorte que mantém a recusa acima. Só sites que **oferecem o download oficialmente**, sem login (archive.org, Wikimedia Commons). YouTube e Vimeo foram testados e ficaram de fora justamente porque só funcionariam com cookies de conta ou proxy, ou seja, contornando controle técnico. **Critério para qualquer site novo**: download oficial e sem login; cookies, contas ou proxies para driblar bloqueio continuam vetados. SSRF tratado no serviço (`media-api`): lista de domínios + `allowed_extractors` do yt-dlp sem o extrator `generic`; o serviço não tem domínio público e a chave fica só no servidor.

**Revisado (2026-10-09, ADR-071) — regra alterada pelo dono do projeto:** o download por link passou a aceitar **qualquer site que funcionar** (escolha explícita via `AskUserQuestion`, depois de explicados o conflito com o §29 e o precedente de 2026-09-21, e com a alternativa de bloquear plataformas cujos termos proíbem). **O que não mudou e não muda**: nenhum mecanismo para contornar bloqueio (cookies, contas, login, proxies, DRM). Se o site impedir, o download falha. **O que mudou**: o Mil1 não verifica termos de plataformas nem licenças; a responsabilidade é de quem baixa (formulário e termos de uso). Risco jurídico/de provedor aceito pelo dono do projeto.

**URLs — SSRF no download por link (ADR-071):** proteção no **socket** do media-api (`services/net_guard.py`): `getaddrinfo` do processo só devolve endereços públicos, o que cobre redirecionamentos, fragmentos HLS/DASH e DNS rebinding. Só protocolos baixados em Python (sem RTMP/RTSP via FFmpeg). Verificado com redirecionamento real para `169.254.169.254` e `127.0.0.1`, ambos bloqueados.

**Documentos, planilhas e apresentações → PDF (ADR-085/086):** o LibreOffice (leitor de formatos complexos, com histórico de falhas) roda **num serviço separado** (`gotenberg`), sem banco, sem chaves e sem domínio público. Usa autenticação básica e aceita só o backend. Recursos que fazem requisições a URLs recebidas estão desligados (`download-from`, `webhook`), e o LibreOffice está proibido de acessar IPs privados e públicos. O arquivo é validado pelo **conteúdo** no backend, e cada rota aceita só a sua família (texto, planilha ou apresentação). O nome enviado ao LibreOffice vem do tipo detectado, nunca do usuário. Limites: 20 MB no envio, 60s por conversão, fila de 5. Verificado: sem senha → 401; `downloadFrom` e webhook para um servidor de teste → nenhum acesso. Documentos-isca com imagem vinculada não fizeram o LibreOffice 26.8 buscar nada **nem sem as proteções**, então o bloqueio do LibreOffice fica como segunda camada, não demonstrada.

**Planilhas (ADR-086):** fórmulas `WEBSERVICE`, referências externas e imagens vinculadas não fizeram nenhum acesso, nem no Gotenberg padrão. Forçando o recálculo, elas saem `Err:540` (conteúdo externo desativado pelo LibreOffice). Macros **não foram demonstradas** nem num sentido nem no outro: a isca não rodou nem com a segurança de macros desligada. A proteção vem do isolamento do serviço. A opção `singlePageSheets` do Gotenberg **não é usada**, porque põe abas ocultas no PDF (vazamento de dados que a pessoa escondeu).

**PDF → Word (ADR-093):** o PDF é lido pelo PyMuPDF/MuPDF (C), um leitor de formato complexo, **num serviço separado** (`pdf-para-word`), sem banco, sem chaves e sem domínio público, com autenticação básica comparada em tempo constante. O serviço não faz requisições de saída. A conversão roda num **processo filho** com limite de memória (1,5 GB, `RLIMIT_AS`) e de tempo (180 s); no timeout, o grupo de processos inteiro é encerrado, inclusive o tesseract. Página gigante é renderizada para OCR com dpi reduzido (no máximo 25 milhões de pixels). Envio acima do limite é recusado pelo `Content-Length` antes de o multipart ser lido. A documentação da API (`/docs`, `/openapi.json`) fica desligada. No backend, o PDF é validado pela assinatura, o nome do usuário nunca vai ao serviço, só mensagens de códigos conhecidos são repassadas ao usuário, e a resposta precisa ser um ZIP de até 50 MB. Verificado em testes: sem senha → 401; limite de memória → falha controlada; timeout → processo encerrado; arquivos temporários apagados.

**Leitor de código de barras (ADR-087):** a zxing-wasm roda inteira no navegador, e o `.wasm` vem do próprio site, não do CDN que a biblioteca usaria por padrão (conferido no navegador: nenhuma requisição externa). A versão é exata (`3.1.5`). Código de barras nunca vira link. A linha digitável do boleto só é mostrada com todos os dígitos verificadores corretos, e a tela pede para conferir valor e beneficiário no app do banco.

## Segredos e infraestrutura (produção, ADR-022/023)

Nunca commitar credenciais; nunca vazar detalhe técnico de erro ao cliente; TLS em trânsito; dados de terceiros só o estritamente necessário.

**Revisado (2026-09-21, primeira revisão pós-deploy):**
- **Segredos nunca versionados**: `.env` nunca foi commitado em todo o histórico do Git (`git log --all --full-history -- .env` vazio); `.gitignore` cobre `.env`/`.env.*` explicitamente. Buscado por padrões de key real (OpenAI `sk-...`, DSN do Sentry) em todo o histórico — nada encontrado. `DATABASE_URL`/`REDIS_URL`/`OPENAI_API_KEY`/`SENTRY_DSN` reais existem só como variáveis de ambiente no Railway, nunca no repositório. OK.
- **Senhas do Docker Compose (2026-12-25)**: as três senhas locais estavam escritas no `docker-compose.yml`, num repositório público. Agora vêm do `.env`, e o compose não sobe se faltarem. Os valores antigos continuam no histórico do Git e não devem ser usados em nenhum ambiente exposto.
- **`JWT_SECRET` obrigatório (2026-12-25)**: em produção, o backend recusa iniciar se a variável faltar ou tiver um dos valores publicados no repositório.
- **TLS**: domínios `*.up.railway.app` (backend e frontend) servidos com HTTPS automático pelo Railway. OK — sem ação necessária até um domínio próprio ser configurado (aí conferir que o certificado cobre o domínio novo).
- **CORS**: `FRONTEND_URL` aponta exatamente para a origem real do frontend em produção (não wildcard `*`), validado testando de verdade contra os domínios do Railway. OK.
- **Rastreamento de erros (Sentry, ADR-023)**: só erros `>= 500` são reportados (filtro explícito em `AllExceptionsFilter`, não o comportamento padrão do SDK) — `400`/`404` (uso normal da API) nunca saem do servidor. Conteúdo de arquivo enviado pelo usuário nunca entra num relatório de erro. PII (IP) não habilitada. OK.
- **Transcrição via API paga (OpenAI, ADR-021)**: único ponto onde conteúdo de arquivo do usuário sai da nossa infraestrutura para um terceiro — só o áudio, só no endpoint de transcrição, só em produção. Documentado explicitamente na política de privacidade. Trade-off aceito, não um gap.
- **Redis**: bug real encontrado e corrigido nesta sessão (`redis-connection.ts`) — a conexão não autenticava contra o Redis do Railway. Não era uma vulnerabilidade de exposição (Redis já não tinha porta pública — `redis.railway.internal`, rede interna do Railway), mas sim uma falha de conectividade; registrado aqui porque a causa raiz (não extrair usuário/senha da URL) poderia mascarar um problema real de autenticação em outro cenário. Corrigido e testado.
- **Sem autenticação/contas**: continua não se aplicando — nenhuma função privada existe ainda (mesma nota da seção API).
- **Rate limiting em memória, instância única**: adequado para o estágio atual (Railway confirma 1 réplica). Vira um gap real só se o projeto escalar para múltiplas instâncias — item já registrado no `ROADMAP.md`, condicionado a essa necessidade.
- **Dependência vulnerável conhecida, não relacionada**: `npm audit` no backend aponta 4 vulnerabilidades "high" em `mysql2`/`deepmerge-ts`, dependências transitivas do Prisma — o projeto usa só PostgreSQL, nunca MySQL, então o código vulnerável nunca é executado. `prisma` (o CLI) é `devDependency`, não roda no servidor em produção — só `@prisma/client`/`@prisma/adapter-pg` (PostgreSQL-only) vão pra produção.

  **Investigado de novo em 2026-09-21** (o usuário pediu pra corrigir): não existe correção real disponível hoje. `npm view prisma version` confirma que `7.10.0` (versão já instalada) é a última **estável** publicada — não há upgrade adiante que resolva. O único "fix" que o `npm audit fix --force` sugere é uma **regressão de major version** pra `prisma@6.19.3` (remove ~96 pacotes, troca o sistema de config todo — o projeto usa `prisma7.config.ts`, construído especificamente pra Prisma 7). Pior: testado com `npm audit fix --force --dry-run`, o próprio resultado simulado **continua reportando as mesmas 4 vulnerabilidades "high"** depois do downgrade — `@prisma/config@6.19.3` ainda depende de `deepmerge-ts@7.1.5`, que está abaixo do `<8.0.0` da faixa vulnerável do advisory. Ou seja: a "correção" sugerida pelo npm não corrige nada, só quebra a versão do Prisma à toa.

  **Decisão**: não aplicar. Downgrade arriscado (quebra o setup de config do Prisma 7, testado e em produção) por zero ganho de segurança real (código já inatingível) e sem sequer resolver o audit. Aguardar uma versão estável futura do Prisma que remova `mysql2`/mova pra uma versão não vulnerável do `deepmerge-ts` no pacote `@prisma/config`, e reavaliar então.
