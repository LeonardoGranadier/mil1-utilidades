# ADR-070 — Download de vídeo por link: serviço Python separado (media-api), só sites com download liberado

**Status:** aceito; a lista de sites permitidos (item 1 da Decisão) foi substituída pelo ADR-071 (qualquer site, SSRF bloqueado no socket)

## Contexto

O usuário tem uma API própria em Python (FastAPI + yt-dlp + FFmpeg, repositório `LeonardoGranadier/youtube_downloader_api`) que baixa vídeo/áudio a partir de um link, e pediu para integrá-la ao Mil1.

O projeto já tem um precedente explícito sobre isso: em 2026-09-21 um "baixador" genérico de YouTube/Instagram/Facebook foi **recusado** (`docs/SECURITY.md`, seção Plataformas; SKILL.md §29), por contornar controles técnicos, violar termos de terceiros e trazer risco de direitos autorais. Esta ADR **não reverte** essa decisão. Ela define o recorte em que um download por link é compatível com o §29 ("priorizar conteúdo do próprio usuário ou conteúdo autorizado").

Testes reais feitos antes de decidir (2026-10-09):

- **YouTube a partir do Railway**: rodado de dentro do container de produção do backend (com autorização explícita do usuário, binário do yt-dlp temporário em `/tmp`, apagado no fim). Resposta `429` seguida de "Sign in to confirm you're not a bot", inclusive com runtime JS (Node). O bloqueio é **por IP de datacenter**. Funcionar exigiria cookies de conta logada ou proxy residencial, ou seja, burlar autenticação/controle técnico (proibido pelo §29), além de ser frágil e pago.
- **Vimeo**: o yt-dlp passou a exigir conta logada, mesmo fora de datacenter. Mesma conclusão.
- **Internet Archive (archive.org)**: funciona, do Railway inclusive.
- **Wikimedia Commons**: funciona.

## Decisão

1. **Lista fechada de sites permitidos**: só `archive.org` e `wikimedia.org`, sites que **oferecem o download oficialmente** (botão de download público) e cujo acervo é majoritariamente de domínio público ou licença livre. YouTube, Vimeo, Instagram, Facebook, TikTok etc. ficam de fora. **Critério para incluir um site novo no futuro**: o próprio site oferece o download do arquivo sem login, e nenhum controle técnico é contornado. Cookies, contas ou proxies para driblar bloqueio estão vetados.
2. **Serviço separado, não reescrito em Node**: a API do usuário roda como um serviço novo (`media-api`) no mesmo projeto do Railway, a partir do repositório dela (Dockerfile próprio: Python 3.13 + FFmpeg, usuário não-root). Reescrever no NestJS duplicaria trabalho só para trocar de linguagem. O yt-dlp é Python nativo e atualiza com frequência (quebra quando os sites mudam), e no serviço separado ele atualiza sem tocar no backend principal.
3. **Sem domínio público**: o `media-api` só é alcançável pela rede privada do Railway (`http://SEU-SERVICO.railway.internal:8000`). O navegador nunca fala com ele; o backend NestJS repassa. A chave (`MEDIA_API_KEY`, header `X-API-Key`) fica só nas variáveis de ambiente dos dois serviços, nunca no frontend.
4. **Segurança no próprio media-api** (mudanças feitas no repositório dele, commits `439f54b` e `b016955`):
   - SSRF: além de validar domínio/HTTPS/sem credenciais/sem porta, o yt-dlp roda com `allowed_extractors` restrito aos extratores desses sites. O extrator `generic`, que aceitaria qualquer URL (inclusive `postgres.railway.internal` ou `169.254.169.254`), nunca é liberado.
   - Limites: duração ≤ 30 min, arquivo ≤ 500 MB, teto de 1080p, transmissão ao vivo bloqueada (configuráveis por env).
   - Arquivos nomeados pelo ID do download (UUID), não pelo título, para que dois usuários não sobrescrevam o arquivo um do outro. Nome amigável só no `Content-Disposition`.
   - Limpeza automática: arquivo e registro apagados `FILE_TTL_MINUTES` (60) depois de prontos.
   - Erros: só mensagens escritas para o usuário saem da API; detalhe técnico do yt-dlp só no log.
5. **Proxy no NestJS** (`modules/media-download/`): segue o contrato assíncrono já existente (ADR-020) para o frontend reaproveitar `useJobStatusPolling`:
   - `POST /api/v1/media/download-url` → `202 { jobId }`
   - `GET .../:jobId` → `{ status, progress?, message? }`
   - `GET .../:jobId/result` → arquivo via stream (não carrega na memória)
   - `GET .../sites` → domínios aceitos, com o media-api como fonte única (o DTO valida só formato `https`, para não manter duas listas que divergem).

   O `jobId` passa por `ParseUUIDPipe` (v4) antes de entrar na URL da chamada interna. O `Content-Disposition` do media-api só é repassado se bater com os dois formatos esperados do Starlette.
6. **Rate limit próprio no `POST`**: 10 pedidos a cada 10 minutos por IP (o padrão é 60/60s), porque cada pedido gera tráfego real de download no servidor (o Railway cobra saída de dados). Polling mantém o limite generoso dos outros jobs (300/60s).
7. **Indisponibilidade isolada**: sem `MEDIA_API_URL`/`MEDIA_API_KEY`, ou com o media-api fora do ar, só essa ferramenta responde `503` com mensagem genérica. Mesmo padrão do `BRAPI_API_KEY` (ADR-047). `401`/`403`/`422`/`5xx` do media-api também viram `503`, porque são problemas de configuração e não do usuário. Só o `400` (mensagem já escrita para o usuário: "Site não suportado", "Vídeo longo demais") é repassado.

## Alternativas descartadas

- **Incluir YouTube com cookies ou proxy residencial**: viola o §29 (burlar autenticação/controle técnico) e os termos do YouTube. Além disso, a conta tende a ser bloqueada e o proxy residencial cobra por GB. Descartado.
- **Expor o media-api com domínio público e chamar direto do navegador**: exigiria a chave no frontend, onde ela ficaria visível a qualquer um, ou deixar a API aberta. Descartado.
- **Reescrever no NestJS como mais uma fila BullMQ**: só troca de linguagem, sem ganho, e acopla a atualização do yt-dlp ao deploy do backend principal.

## Verificação

- **media-api**: 37 testes (pytest; 27 novos: política de URL com casos de SSRF, rotas, limpeza por TTL, nome de arquivo). Imagem Docker testada localmente com download real (MP4 360p h264+aac e MP3 192 kbps conferidos com `ffprobe`), limites de duração/tamanho e limpeza. Em produção, de dentro do container no Railway: YouTube recusado com 400, Wikimedia info OK, download real do archive.org concluído em 12s.
- **Achado no caminho**: `uvicorn --host ::` escuta **só IPv6**, o que quebraria o health check IPv4. Host vazio (`--host ""`) escuta nos dois; testado antes do deploy. Também corrigido o fallback do modo áudio, que baixava o vídeo de maior resolução (2250p no Wikimedia) só para extrair o som; agora o teto é 480p.
- **Backend**: 22 testes unitários do serviço (`fetch` simulado: mapeamento de status, repasse só de 400, 503 para o resto, `Content-Disposition` inesperado substituído) e 11 e2e (DTO e UUID recusados antes de chamar o media-api, 503 sem configuração). Suítes completas: 257/257 unitários, 82/82 e2e. Fluxo real ponta a ponta: backend local → media-api em Docker → archive.org, MP3 recebido com `Content-Disposition` correto, YouTube recusado com a mensagem do media-api, `429` a partir do 11º `POST` com o polling seguindo liberado.

**Em produção (2026-10-09, depois do deploy):** pelo domínio real `api.mil1utilidades.com.br`, YouTube recusado com 400, download do Wikimedia concluído em 3s e arquivo válido (`ffprobe`), CORS restrito ao `www`. Dois achados desse teste:
- Pedir 360p no Wikimedia entregou **240p em WebM**. O comportamento está correto: lá a versão 360p não tem áudio e não existe faixa de áudio separada para juntar, então a maior versão com áudio até 360p é 240p. O formato do arquivo é o da origem; o vídeo não é recodificado, que seria pesado e lento. A documentação, que prometia "MP4", foi corrigida.
- O backend não expõe `Content-Disposition` via CORS. Não é necessário: no frontend o botão de baixar será um **link direto** para `/result` (navegação, não `fetch`). O navegador lê o nome sozinho e grava o arquivo direto em disco, em vez de segurar até 500 MB na memória como blob, que é o padrão das outras ferramentas.
- O primeiro deploy falhou três vezes com `429` do Docker Hub no builder do Railway. As imagens base passaram para o espelho público da AWS (ver `docs/DEPLOY.md`).

**Ferramenta no frontend** (`features/video/DownloadFromUrlForm.tsx`, categoria Áudio e vídeo, grupo novo "Baixar", rota `/ferramentas/audio-video/baixar-por-link`):
- Campo de URL grande (mesmo tratamento do encurtador, sem `FileDropZone`), escolha vídeo/só áudio, qualidade máxima (some no modo áudio), barra de progresso com a porcentagem real do servidor (o `fetchStatus` passado ao `useJobStatusPolling` grava o `progress` como efeito colateral, sem mudar o hook compartilhado).
- O botão de salvar é um `<a href>` direto para `/result`, sem `fetch` + Blob (ver acima).
- Lista de sites lida de `GET .../sites`, com texto fixo de fallback se a consulta falhar. Avisos de limite e de licença visíveis no próprio formulário.
- Texto PT/EN co-locado (molde do ADR-068). As mensagens de erro do backend continuam em PT (mesma limitação já registrada).
- Política de privacidade e termos de uso atualizados (`docs/` e `frontend/public/*.html`): o servidor, não o navegador, busca o arquivo no site de origem; arquivo, link e título guardados por até 60 minutos; responsabilidade pela licença de cada obra; limites na tabela.
- Verificação: 7 testes de componente (progresso, link direto sem Blob, qualidade omitida em "melhor"/áudio, erro do backend, falha do job, fallback dos sites, EN). Suíte completa: 701/701, `tsc`/lint limpos. Navegador real (Playwright, Chromium) contra backend local + media-api em Docker: YouTube recusado com a mensagem certa, download real do archive.org salvo como `Big Buck Bunny.mp3` (MP3 válido, 596 s), 375px em EN sem rolagem horizontal. Um ajuste visual saiu desse teste: no celular o seletor de qualidade cortava o texto, então o rótulo passou a ficar acima dele em telas estreitas. Build de produção gera a página de SEO da ferramenta (91 ferramentas no sitemap).

**Revisão a pedido do usuário (2026-10-09): resolução exata e vídeo sempre com som.** Ao ver o primeiro resultado (pedir 360p no Wikimedia entregou 240p), o usuário pediu que o vídeo viesse na qualidade escolhida e com som, e que a escolha fosse entre as resoluções reais do vídeo (opções confirmadas via `AskUserQuestion`; "mais formatos" e "vídeo e áudio separados" ficaram de fora).
- **Duas etapas no site**: "Ver opções" chama `POST .../info` (título, autor, duração, miniatura e `availableHeights`); o usuário escolhe uma resolução real e baixa. Trocar o link limpa as opções.
- **media-api escolhe o formato no código** (`pick_video_format`), na altura exata, em vez de um seletor do yt-dlp com fallback para resolução menor. O som é conferido **no arquivo real com `ffprobe`**. **Achado**: os metadados enganam: o 360p do Wikimedia diz "video only", mas o arquivo tem MP3. Era isso que fazia a versão anterior cair para 240p. Se o arquivo vier mudo de verdade, o media-api baixa o áudio da versão mais leve que tenha som e junta com FFmpeg sem recodificar o vídeo (MP4 com AAC, ou MKV se o codec não couber em MP4). O seletor do yt-dlp não resolve esse caso, porque não aceita tirar áudio de um formato que também tem vídeo (testado).
- **Miniatura**: só repassada se for HTTPS de um site permitido (conferido no media-api e de novo no NestJS), exibida com `referrerPolicy="no-referrer"`. Como o navegador do usuário a carrega direto da origem, a política de privacidade passou a dizer isso explicitamente (corrigindo o texto anterior, que dizia que a origem só vê o servidor).
- **Verificação**: media-api 58/58 (21 novos, com formatos reais dos dois sites e junção com arquivos gerados pelo FFmpeg); backend 27 unitários + 17 e2e do módulo; frontend 704/704. Navegador real: Wikimedia 360p → `.mov` 360p **com MP3** (antes 240p), archive.org 360p → `.mp4` 360p **com AAC**, 375px sem rolagem horizontal.
- **Tropeço no caminho**: ao criar um helper `utils/formatDuration.ts`, um arquivo com esse nome **já existia** (usado por Pomodoro, cronômetro e contagem regressiva) e foi sobrescrito. Percebido na hora, restaurado com `git checkout` antes de qualquer commit, e o formulário passou a reusar a função existente.

## Consequências

- Novo serviço no Railway (custo de uso, provavelmente pequeno; tráfego de saída proporcional ao uso, limitado pelo rate limit e pelos tetos de tamanho).
- O resultado vive no disco efêmero do media-api: um redeploy dele perde downloads em andamento (o media-api marca como erro ao subir). Aceito, mesmo trade-off dos jobs em memória (ADR-019).
- Política de privacidade e termos de uso mencionam a ferramenta (o link enviado e a requisição ao site de origem partem do nosso servidor).
- `docs/SECURITY.md` (Plataformas) registra o recorte e o critério para novos sites.
