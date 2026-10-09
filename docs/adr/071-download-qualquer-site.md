# ADR-071 — Download por link de qualquer site, com SSRF bloqueado no socket

**Status:** aceito. Substitui a parte do ADR-070 que limitava a ferramenta a uma lista de sites (archive.org, Wikimedia Commons). O resto do ADR-070 (serviço separado, proxy, resolução exata, vídeo sempre com som) continua valendo.

## Contexto

Depois de a ferramenta "Baixar vídeo por link" ir ao ar só com archive.org e Wikimedia Commons, o usuário disse que esperava outra coisa: baixar qualquer vídeo a partir de uma URL e só bloquear quando o site não deixar.

Antes de decidir, foram explicados três pontos:

1. **Não existe sinal automático de "o site permite"**: o yt-dlp baixa o que consegue tecnicamente. Instagram, TikTok, Facebook e X funcionam tecnicamente, mas os termos deles proíbem baixar. O YouTube já bloqueia sozinho os IPs do Railway (testado no ADR-070).
2. **Conflito com a regra do próprio projeto**: SKILL.md §29 ("respeitar termos aplicáveis") e o precedente de 2026-09-21 em `docs/SECURITY.md` (baixador genérico recusado).
3. **SSRF**: aceitar qualquer URL reabre o risco de o servidor ser usado para alcançar a rede interna do Railway.

Opções apresentadas via `AskUserQuestion`: (a) abrir para qualquer site **menos** uma lista de plataformas cujos termos proíbem (recomendada); (b) só acrescentar links diretos de vídeo; (c) **qualquer site que funcionar**. O usuário escolheu **(c)**.

## Decisão

1. **Qualquer site que o yt-dlp consiga baixar**, mais links diretos de arquivo (`.mp4`, `.webm` etc. pelo extrator genérico), via `http` ou `https`. Sem lista de permitidos nem de bloqueados.
2. **O que continua proibido, sem exceção**: cookies, contas, login ou proxies para contornar bloqueio. Se o site impedir (bloqueio de IP, exigência de login, DRM, `403`/`429`), o download falha com mensagem genérica. É exatamente o "só bloquear quando o site não deixa" pedido. A ferramenta continua não burlando autenticação, paywall, DRM nem controle técnico (essa parte do §29 segue intacta).
3. **A regra §29 muda na parte de termos de terceiros**: o Mil1 não verifica se o download respeita os termos de cada plataforma nem a licença de cada obra. Essa responsabilidade passa a ser **explicitamente de quem baixa**, dito no formulário e nos termos de uso. **Risco aceito pelo dono do projeto**: notificações de direitos autorais (DMCA), problemas com o provedor (Railway) e associação do domínio a esse uso.
4. **SSRF bloqueado no socket** (`services/net_guard.py` no media-api), não só na URL inicial:
   - `socket.getaddrinfo` do processo inteiro é substituído por uma versão que só devolve **endereços públicos** (`ipaddress.is_global`). Ficam de fora loopback, redes privadas, `fd12::/16` do Railway, link-local/metadados (`169.254.169.254`), CGNAT, multicast, e IPv4 embutido em IPv6 (`::ffff:`, 6to4, Teredo).
   - Cobre **redirecionamentos**, fragmentos de HLS/DASH e CDNs, porque toda conexão que o yt-dlp abre resolve o nome por ali. Cobre **DNS rebinding**, porque a conexão usa o endereço que a própria função filtrou, sem janela entre checar e conectar.
   - **Exceção só para o bind do próprio servidor** (`getaddrinfo(None, porta, AI_PASSIVE)`, usado pelo uvicorn). `"0.0.0.0"` e `"::"` **não** entram na exceção: como destino de conexão, no Linux eles levam à própria máquina.
   - **Só protocolos baixados em Python** (`http`, `https`, HLS/DASH nativos, `hls_prefer_native`). RTMP/RTSP etc. seriam baixados pelo FFmpeg, um processo à parte que a proteção não cobre; esses formatos são descartados na escolha.
   - Checagem antecipada da URL (`url_policy.py`) só para responder `400` com mensagem clara: esquema http/https, sem usuário/senha, porta 80/443, host resolvendo só para endereços públicos.
   - Conferido que a imagem não tem `curl_cffi` (que resolveria DNS fora do Python); `websockets` e o `urllib` do yt-dlp passam pelo Python.
5. **Página com vários vídeos** (playlist, galeria): recusada pedindo o link de um vídeo só, em vez de baixar o primeiro em silêncio.
6. **Link direto sem resolução conhecida**: o info devolve `has_video: true` com `available_heights: []`; o site mostra só "Original" e baixa o arquivo como está.
7. **Miniatura de qualquer site**, só HTTPS e só com caracteres seguros (conferido no media-api e no NestJS), exibida com `referrerPolicy="no-referrer"`. A política de privacidade já diz que ela é carregada pelo navegador direto da origem.
8. Limites mantidos: 30 min, 500 MB, 1080p, transmissão ao vivo bloqueada, rate limit de 10 downloads e 30 consultas a cada 10 min por IP, limpeza em 60 min.

## Alternativas descartadas (registradas)

- **Bloquear plataformas cujos termos proíbem** (a recomendação): descartada pelo dono do projeto.
- **Validar só a URL inicial**: insuficiente. Um site público pode redirecionar para `169.254.169.254` ou mudar o DNS entre a checagem e a conexão. Testado: o redirecionamento é exatamente o caso que só a proteção no socket pegou.

## Verificação

- **media-api**: 90 testes (32 novos: classificação de IPs com casos de ataque, URLs aceitas/recusadas com DNS falso, bloqueio no socket inclusive de respostas mistas público+privado, bind do servidor liberado, protocolos inseguros descartados, link direto, playlist).
- **Docker, rede real**:
  - A API sobe com a proteção ativa.
  - `https://httpbin.org/redirect-to?url=http://169.254.169.254/...` e `...?url=http://127.0.0.1:8000/...` foram **bloqueados no socket** (log: "Endereço bloqueado (não é público)").
  - `http://169.254.169.254/` direto foi recusado com 400.
  - O link direto `archive.org/download/.../big_buck_bunny_720p_surround.mp4` (que redireciona para outro servidor do archive.org) foi baixado inteiro com a proteção ligada: MP4 h264 + aac.
  - Página sem vídeo: erro genérico.
  - Dois "falsos alarmes" investigados antes de concluir: um link do Blender que não existe mais (404 do próprio site) e um `429` do Wikimedia depois de muitos testes seguidos. Este é o comportamento "o site não deixou" funcionando.
- **Backend**: 27 unitários + 18 e2e do módulo. **Frontend**: 704/704.

## Consequências

- O escopo da ferramenta passa a ser o de um baixador genérico. O risco jurídico e de conta no provedor é do dono do projeto, registrado aqui e nos termos.
- `GET /media/download-url/sites` deixa de existir (no media-api e no backend).
- SKILL.md §29 e `docs/SECURITY.md` (Plataformas, URLs) atualizados para refletir a nova regra e onde está a proteção de SSRF.
