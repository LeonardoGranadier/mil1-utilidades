# Deploy (Railway)

Decisão registrada em ADR-022. **Em produção**, com domínio próprio: `https://www.mil1utilidades.com.br` (frontend) e `https://api.mil1utilidades.com.br` (backend) — testado de ponta a ponta (ver `## Verificação` no final).

## Serviços

- **Postgres** — plugin gerenciado do Railway.
- **Redis** — plugin gerenciado do Railway.
- **backend** — Docker, root directory `backend/` (usa `backend/Dockerfile`, já existente).
- **frontend** — Docker, root directory `frontend/` (usa `frontend/Dockerfile`, já existente — build Vite servido por nginx).
- **gotenberg** — Docker, root directory `gotenberg/` (usa `gotenberg/Dockerfile` + `railway.json`). Word, Excel e PowerPoint → PDF (ADR-085/086). **Sem domínio público**: só a rede privada do Railway.
- **pdf-para-word** — Docker, **outro repositório, público** (`LeonardoGranadier/mil1-pdf-para-word`, AGPL por causa do PyMuPDF). PDF → Word (ADR-093). **Sem domínio público**: só a rede privada do Railway.
- **media-api** — Docker, **outro repositório** (`LeonardoGranadier/youtube_downloader_api`, usa o `Dockerfile`/`railway.json` de lá). Download de vídeo por link (ADR-070). **Sem domínio público**: só a rede privada do Railway.

## Passo a passo

1. Criar conta no Railway, criar um projeto novo, conectar o repositório GitHub (`LeonardoGranadier/mil1-utilidades`).
2. Adicionar o plugin **PostgreSQL** ao projeto (um clique, "New" → "Database" → "PostgreSQL").
3. Adicionar o plugin **Redis** da mesma forma.
4. Adicionar um serviço a partir do repo para o **backend**:
   - Root directory: `backend`
   - Railway detecta `backend/Dockerfile` automaticamente (build por Docker, não Nixpacks).
   - Variáveis de ambiente do serviço (nome exato à esquerda, valor à direita — **confira caractere por caractere**, ver `## Problemas reais encontrados`):
     ```
     NODE_ENV=production
     DATABASE_URL=${{Postgres.DATABASE_URL}}
     REDIS_URL=${{Redis.REDIS_URL}}
     TRANSCRIPTION_PROVIDER=openai
     OPENAI_API_KEY=<só a key, começando com "sk-" — nada de "OPENAI_API_KEY=" na frente>
     FRONTEND_URL=http://localhost
     GOOGLE_CLIENT_ID=<do OAuth Client ID criado no Google Cloud Console, ver "## PDF → Word (ADR-093)

Serviço `pdf-para-word`, do repositório **público** `LeonardoGranadier/mil1-pdf-para-word` (o código precisa ser público por causa da AGPL do PyMuPDF; o resto do site continua privado).

1. `railway add --service pdf-para-word` → **Empty Service**.
2. Senha (gerar com `python3 -c "import secrets;print(secrets.token_urlsafe(32))"`), definida **com a saída descartada**:

   ```bash
   railway variables --service pdf-para-word --set "AUTH_USERNAME=mil1" --set "AUTH_PASSWORD=..." --set "PORT=8080" >/dev/null
   ```

3. Healthcheck e reinício na instância (`serviceInstanceUpdate`, como no gotenberg): `healthcheckPath:"/health"`, `restartPolicyType:ON_FAILURE`.
4. `railway service source connect --service pdf-para-word --repo LeonardoGranadier/mil1-pdf-para-word --branch main`.

- **Não gerar domínio.** O backend alcança por `http://SEU-SERVICO.railway.internal:8080`. O uvicorn escuta em IPv4 e IPv6 (`--host ''`; `--host ::` deixava o IPv4 recusado, visto testando).
- **Variáveis no backend** (por referência):

  ```
  PDF_TO_WORD_URL=http://SEU-SERVICO.railway.internal:8080
  PDF_TO_WORD_USERNAME=${{pdf-para-word.AUTH_USERNAME}}
  PDF_TO_WORD_PASSWORD=${{pdf-para-word.AUTH_PASSWORD}}
  ```

  Sem elas, só essa ferramenta responde `503`.
- Medido em produção (2026-11-03): 50 páginas com texto em 12 s, 10 escaneadas em 8 s. O contêiner enxerga 48 núcleos; por isso o processo de conversão roda com `OPENBLAS_NUM_THREADS=1`/`OMP_THREAD_LIMIT=1` (sem isso, a OpenBLAS estourava o limite de memória e toda conversão falhava).
- **Testar localmente**:

  ```bash
  docker build -t mil1-pdf-para-word https://github.com/LeonardoGranadier/mil1-pdf-para-word.git#main
  docker run -d -p 8099:8080 -e AUTH_USERNAME=mil1 -e AUTH_PASSWORD=teste mil1-pdf-para-word
  PDF_TO_WORD_URL=http://localhost:8099 PDF_TO_WORD_USERNAME=mil1 PDF_TO_WORD_PASSWORD=teste npm run test:e2e -- test/pdf-to-word.e2e-spec.ts   # em backend/
  ```

## Login com Google (ADR-040)">
     GOOGLE_CLIENT_SECRET=<idem>
     GOOGLE_CALLBACK_URL=https://<domínio do backend>/api/v1/auth/google/callback
     JWT_SECRET=<string aleatória longa, ex.: openssl rand -hex 32 — nunca reaproveitar o valor de dev>
     BRAPI_API_KEY=<key gratuita gerada em https://brapi.dev/dashboard, ver ADR-047>
     ```
     Sem `GOOGLE_CLIENT_ID`/`GOOGLE_CLIENT_SECRET`, o backend sobe normalmente (fallback `'not-configured'`, ver `docs/adr/040-contas-google-sync.md`) — só o login com Google fica inoperante até configurar. Sem `BRAPI_API_KEY`, o backend também sobe normal — só a ferramenta "Cotação de ações e FIIs" fica indisponível.
     (`${{Postgres.DATABASE_URL}}`/`${{Redis.REDIS_URL}}` são referências a variáveis de outro serviço no mesmo projeto — digite `${{` no campo de valor e deixe o Railway autocompletar/sugerir; não digite o nome do serviço de cabeça, pode ter mudado.)
     `FRONTEND_URL` fica provisório por enquanto — atualizado no passo 7.
   - **Não mexer em "Start Command"** — deixe em branco, pra usar o `CMD` do `Dockerfile`. Healthcheck path (`/api/v1/health`) já vem configurado via `backend/railway.json` (config-as-code, lido automaticamente).
5. Em Settings → Networking do serviço backend, gerar um domínio público ("Generate Domain"). Anotar a URL gerada (ex.: `backend-production-xxxx.up.railway.app`).
6. Adicionar outro serviço a partir do mesmo repo para o **frontend**:
   - Root directory: `frontend`
   - Build argument: `VITE_API_URL=https://<domínio do backend do passo 5>/api/v1`
   - Gerar um domínio público para este serviço também — o Railway pode pedir a **porta de destino**: informe `80` (o `nginx` do `frontend/Dockerfile` escuta ali via `EXPOSE 80`).
7. Voltar ao serviço backend e atualizar `FRONTEND_URL` para a URL real do frontend (`https://<domínio do frontend>`) — precisa bater exatamente com a origem usada pelo navegador, é o que o CORS (`app.enableCors`, `src/main.ts`) valida.
8. **Aplicar as mudanças**: no topo do canvas do projeto, se aparecer "Apply N changes"/"Deploy", clique — mudanças feitas no canvas (criar/remover serviço, variáveis) ficam num estado de rascunho até você confirmar (ver `## Problemas reais encontrados`).
9. **Migrations — passo manual e deliberado** (ADR-015: nunca automático no boot do container, mesma regra do Docker Compose local). `railway run` **não funciona aqui** — o Postgres do Railway só é alcançável pela rede interna deles, não da sua máquina. Use SSH direto no container:
   ```bash
   npm install -g @railway/cli   # uma vez só
   railway login
   railway link                 # escolher o projeto e (quando perguntado) o serviço backend
   railway ssh --service backend
   # dentro do container (prompt muda para root@<container-id>:/app#):
   npx prisma migrate deploy --config prisma7.config.ts
   exit
   ```
   (`railway ssh` pede uma chave SSH local — se não tiver uma, ele orienta a gerar com `ssh-keygen -t ed25519` e registrar na hora.)
   Repetir o comando de migrate sempre que uma migration nova for adicionada ao schema.
10. Verificar (ver `## Verificação` abaixo para os comandos exatos).
11. Configurar um limite/alerta de gasto no Railway (conta → Usage/Billing) — o plano é cobrado por uso, sem limite padrão.

## Download de vídeo por link (ADR-070)

Serviço `media-api` criado em 2026-10-09 via CLI, a partir do repositório da API Python:

```bash
railway add --service media-api --repo LeonardoGranadier/youtube_downloader_api --branch main --variables "PORT=8000"
```

- **Não gerar domínio** para ele ("Generate Domain"/`railway domain`). O backend alcança por `http://SEU-SERVICO.railway.internal:8000`; ninguém de fora precisa.
- **Chave**: gerar com `python3 -c "import secrets;print(secrets.token_urlsafe(32))"` e definir com `railway variables --service media-api --set "MEDIA_API_KEY=..." >/dev/null`. **Tropeço real**: passar a chave em `railway add --variables` faz a CLI **imprimir o valor na tela** ao confirmar; a chave exibida foi trocada na hora. Use sempre `--set` com a saída descartada.
- **Variáveis no backend** (referência, para a chave nunca ser copiada à mão):

  ```
  MEDIA_API_URL=http://SEU-SERVICO.railway.internal:8000/api/v1
  MEDIA_API_KEY=${{media-api.MEDIA_API_KEY}}
  ```

  Sem elas, só essa ferramenta responde `503`; o resto do backend sobe normal.
- **Achado real (IPv4/IPv6)**: a rede privada do Railway pode usar IPv6, e `uvicorn --host ::` escuta **só** em IPv6, o que quebraria o health check. O Dockerfile do media-api usa `--host ""` (escuta nos dois); conferido antes do deploy.
- **Verificar** (de dentro do backend, sem expor nada):

  ```bash
  railway ssh --service backend -- node -e 'fetch("http://SEU-SERVICO.railway.internal:8000/api/v1/health").then(r=>r.text()).then(console.log)'
  ```

## Word, Excel e PowerPoint → PDF (ADR-085/086)

As três ferramentas usam o mesmo serviço e as mesmas variáveis: o ADR-086 não exige nenhuma configuração nova no Railway.

Serviço `gotenberg` (LibreOffice), a partir da pasta `gotenberg/` deste repositório.

Ordem usada na ativação (2026-11-01), para o primeiro build já sair do diretório certo:

1. `railway add --service gotenberg` → **Empty Service** (sem repositório ainda).
2. Senha e porta (abaixo).
3. Diretório-raiz e opções de deploy. O Railway **não aceita mais** apontar `railwayConfigFile` pela API ("Config as Code is deprecated"), então as opções do `gotenberg/railway.json` foram gravadas direto na instância:

   ```bash
   railway api 'mutation($s:String!,$e:String!){ serviceInstanceUpdate(serviceId:$s, environmentId:$e, input:{rootDirectory:"/gotenberg", dockerfilePath:"Dockerfile", watchPatterns:["/gotenberg/**"], healthcheckPath:"/health", healthcheckTimeout:120, restartPolicyType:ON_FAILURE, restartPolicyMaxRetries:5}) }' --raw-var s=<service id> --raw-var e=<environment id>
   ```

   Pelo painel é o mesmo: Settings → Source → Root Directory = `/gotenberg`.
4. `railway service source connect --service gotenberg --repo LeonardoGranadier/mil1-utilidades --branch main` (dispara o primeiro build, ~45s).

- **Não gerar domínio** para ele. O backend alcança por `http://SEU-SERVICO.railway.internal:<PORT>`.
- **Senha**: gerar com `python3 -c "import secrets;print(secrets.token_urlsafe(32))"` e definir **com a saída descartada** (mesmo tropeço do media-api):

  ```bash
  railway variables --service gotenberg --set "GOTENBERG_API_BASIC_AUTH_USERNAME=mil1" --set "GOTENBERG_API_BASIC_AUTH_PASSWORD=..." --set "PORT=3000" >/dev/null
  ```

- **Variáveis no backend** (por referência, a senha nunca é copiada à mão):

  ```
  GOTENBERG_URL=http://SEU-SERVICO.railway.internal:3000
  GOTENBERG_USERNAME=${{gotenberg.GOTENBERG_API_BASIC_AUTH_USERNAME}}
  GOTENBERG_PASSWORD=${{gotenberg.GOTENBERG_API_BASIC_AUTH_PASSWORD}}
  ```

  Sem elas, só essa ferramenta responde `503`.
- Escuta em IPv4 e IPv6 (servidor em Go em `:PORT`), conferido em `/proc/net/tcp6` no contêiner local.
- **Testar localmente** a mesma imagem:

  ```bash
  docker build -t mil1-gotenberg gotenberg/
  docker run -d -p 3102:3000 -e PORT=3000 -e GOTENBERG_API_BASIC_AUTH_USERNAME=mil1 -e GOTENBERG_API_BASIC_AUTH_PASSWORD=teste mil1-gotenberg
  GOTENBERG_URL=http://localhost:3102 GOTENBERG_USERNAME=mil1 GOTENBERG_PASSWORD=teste npm run test:e2e -- test/pdf.e2e-spec.ts   # em backend/
  ```

- **Verificar em produção**: pela API pública, enviando `backend/test/fixtures/sample-document.docx` para `POST /api/v1/pdf/from-word` e seguindo o `jobId` (deve sair um PDF A4 de 2 páginas). Ou, de dentro do backend:

  ```bash
  railway ssh --service backend -- node -e 'fetch("http://SEU-SERVICO.railway.internal:3000/health").then(r=>r.text()).then(console.log)'
  ```

## Login com Google (ADR-040)

O OAuth Client ID/Secret usado em desenvolvimento (`http://localhost:3000/api/v1/auth/google/callback`) **não funciona em produção** — precisa de um Client separado (ou o mesmo projeto do Google Cloud, com uma segunda URI de redirecionamento autorizada) apontando para o domínio real:

1. [console.cloud.google.com](https://console.cloud.google.com) → mesmo projeto usado em dev (ou um novo).
2. "APIs e serviços" → "Credenciais" → editar o OAuth Client ID já existente (ou criar um novo, tipo "Aplicativo da Web").
3. Em "URIs de redirecionamento autorizados", adicionar: `https://api.mil1utilidades.com.br/api/v1/auth/google/callback` (mesma URI que vai em `GOOGLE_CALLBACK_URL`, ver variáveis acima) — **sem apagar** a URI de `localhost` usada em dev, senão o login para de funcionar localmente.
4. Se a tela de consentimento OAuth ainda estiver em modo "Teste" (comum em projeto novo), só as contas Google cadastradas como testadoras conseguem logar — publicar a tela de consentimento ("Publicar app") quando o login precisar funcionar para qualquer usuário, não só o time de desenvolvimento.
5. Configurar `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_CALLBACK_URL` e `JWT_SECRET` no serviço backend do Railway (ver passo 4 acima).
6. **Aplicar a migration do ADR-040 no banco de produção** (`npx prisma migrate deploy` via `railway ssh`, mesmo comando do passo 9 acima) — fácil de esquecer justamente porque, ao contrário das variáveis de ambiente, não faz parte do checklist mental de "configurar OAuth". Sem isso, o login com o Google **completa normalmente** (o handshake com o Google funciona) mas o backend responde `500` no callback, porque tenta gravar num `users` que não existe ainda.

**Achado real no primeiro deploy deste recurso**: aconteceu exatamente essa sequência — variáveis configuradas e testadas certinho (client_id/secret/redirect_uri conferidos via `curl` em `/api/v1/auth/google`, cada um só passando a valer depois de clicar em "Deploy"/"Apply changes" no canvas do Railway, mesmo comportamento já documentado abaixo), login com o Google completando o fluxo inteiro (voltou com `code` e `scope` válidos na URL do callback), e só então um `500` genérico. A causa não estava em nenhuma variável — era a migration do banco, esquecida por não estar na lista mental de "coisas do OAuth". Rodar o passo 6 acima resolveu na hora.

**Ainda não verificado contra o domínio real de produção** (só localmente, onde frontend/backend já rodam em portas diferentes de `localhost`, testando o caso cross-origin básico): o cookie de sessão (`mil1_session`) usa `SameSite=Lax` sem `Domain` explícito, pensado para o par de subdomínios reais (`www.`/`api.mil1utilidades.com.br`) — mas isso só é confirmado de fato testando um login real depois do próximo deploy (mesmo espírito da descoberta do bug de autenticação do Redis, abaixo — problemas de configuração cross-serviço só aparecem contra o ambiente real).

## Transcrição em produção (ADR-021)

`TRANSCRIPTION_PROVIDER=openai` (configurado no passo 4) troca o motor de transcrição do whisper.cpp local para a API paga da OpenAI — resolve o problema de levar o modelo de ~148MB (`backend/models/ggml-base.bin`, usado só em dev via volume do Docker Compose) para o Railway, que não tem um equivalente direto de bind-mount de um caminho do host. Sem essa variável (ou com qualquer valor diferente de `openai`, incluindo erro de digitação), o backend tenta usar whisper.cpp local — que falha no Railway por falta do modelo.

## Problemas reais encontrados (primeiro deploy)

- **Docker Hub com `429 Too Many Requests` no builder do Railway (2026-10-09)**: o deploy do ADR-070 falhou 3 vezes seguidas em ~20s, no backend **e** no frontend (que nem tinha mudado), ao baixar `node:22-bookworm-slim`/`nginx:1.27-alpine`. É limite de requisições anônimas do Docker Hub no IP do builder, não problema do código; produção continuou no ar com a versão anterior. Esperar ~10 min não resolveu. Correção: imagens base pelo espelho público da AWS (`public.ecr.aws/docker/library/...`), que tem as mesmas imagens oficiais (nginx conferido com o mesmo ID de imagem). Sintoma para reconhecer: falha na etapa `load metadata for docker.io/...` com `429`, em `railway logs --build <deployment-id>`.

Tudo isso aconteceu de verdade configurando este projeto — vale ler antes de repetir o processo:

- **Mudanças no canvas ficam pendentes até clicar "Deploy"**: criar serviços, deletar um serviço, editar variáveis — nada disso é aplicado na hora. Um "Apply N changes" no topo da tela é o sinal de que existe algo pendente. A CLI (`railway status`, `railway link`) só enxerga o estado **aplicado**, então enquanto houver mudanças pendentes ela mostra dados desatualizados/confusos (ex.: um serviço deletado no rascunho ainda aparecia na CLI, e serviços recém-criados não apareciam).
- **Um serviço automático pode sobrar do primeiro clique em "Deploy from GitHub repo"**: se o Railway criar um serviço sozinho antes de você configurar o root directory, ele faz build da raiz do repo (sem `Dockerfile` lá) e falha. Apague esse serviço extra — não tente consertar a root directory dele, é mais simples recriar do zero apontando pra pasta certa.
- **Campo "Start Command" ≠ "Healthcheck Path"**: são campos diferentes na interface; colar o caminho do healthcheck (`/api/v1/health`) no campo errado ("Start Command") faz o Railway tentar executar esse caminho como se fosse o processo principal do container, e o deploy falha com "The executable ... could not be found". Resolvido definindo o healthcheck via `backend/railway.json` (arquivo versionado) em vez de mexer nesse campo pela interface.
- **`railway run` não alcança bancos/serviços internos do Railway**: o comando roda **localmente**, só injeta variáveis de ambiente — não dá acesso à rede privada onde `postgres.railway.internal`/`redis.railway.internal` vivem. Para rodar comandos que precisam dessa rede (como `prisma migrate deploy`), use `railway ssh --service <nome>` para abrir um shell dentro do container real, e rode o comando de lá.
- **Erro de digitação em nomes E valores de variável, duas vezes**: `OPNAI_API_KEY` (faltando o "E") em vez de `OPENAI_API_KEY`, e depois o valor certo mas com um erro de digitação também (`opnai` em vez de `openai` em `TRANSCRIPTION_PROVIDER`). Também aconteceu de o **valor** de uma variável acabar contendo `NOME_DA_VARIAVEL=valor` inteiro colado, em vez de só o valor — a OpenAI rejeitou com "Incorrect API key provided: OPENAI_A...", o que expôs o erro (o valor enviado começava com o nome da variável, não com `sk-`). Confira cada nome e valor com atenção depois de digitar.
- **Nome da variável do Redis ficou `REDIS`, não `REDIS_URL`**: ao usar o autocomplete de referência (`${{`), o campo de **nome** da variável não é preenchido sozinho — só o valor. Escrever o nome errado (mesmo com o valor certo referenciado) faz o código não encontrar a variável (lê `process.env.REDIS_URL`, que fica `undefined`) e cair num padrão (`redis://localhost:6379`) que não existe no container — a fila trava tentando conectar pra sempre, sem erro nem timeout visível pro cliente (esse era, na verdade, **também** um bug real no próprio código: a função de conexão do Redis nunca extraía usuário/senha da URL, então mesmo com o nome certo a autenticação falharia contra o Redis do Railway, que exige senha — corrigido em `backend/src/common/queue/redis-connection.ts`).
- **Múltiplos projetos com nomes parecidos**: o Railway dá nomes aleatórios aos projetos (`perceptive-renewal`, `kind-inspiration`...) — fácil de perder o fio caso mais de um exista na conta. Conferir sempre o ID do projeto na URL do navegador (`railway.com/project/<id>`) contra o que a CLI reporta, se algo parecer inconsistente.
- **CNAME no domínio raiz (apex) não é aceito pelo Registro.br**: tentar criar um registro CNAME com o campo "Nome" em branco (representando `seudominio.com.br` puro, sem subdomínio) falha com "o campo 'nome' é obrigatório" — é uma limitação real do protocolo DNS (CNAME não pode coexistir com os registros obrigatórios do apex, como NS/SOA), não um bug do painel. Solução: usar `www.seudominio.com.br` como endereço principal do frontend (CNAME normal, funciona igual a qualquer subdomínio) em vez do domínio raiz puro.
- **Modo Básico do Registro.br (que tem a opção de redirecionamento de domínio) é incompatível com múltiplos registros CNAME/TXT**: ele exige no máximo 3 entradas no total, nenhum TXT, e nenhum CNAME com nome diferente de "www" — nosso setup (backend em `api.`, frontend em `www.`, mais os TXT de verificação do Railway) usa mais que isso. Habilitar o Modo Básico **remove automaticamente** as entradas em desacordo, quebrando o domínio do backend. Não habilitar se já tiver um CNAME de subdomínio diferente de "www" configurado.
- **Ao adicionar um domínio customizado no Railway, confirme a "Target Port" que ele preenche sozinho**: no caso do frontend, o Railway preencheu automaticamente `8080` para o domínio customizado, enquanto o domínio padrão (`*.up.railway.app`) já estava correto em `80` (a porta real que o `nginx` do `frontend/Dockerfile` escuta). Isso causa `502 Bad Gateway` só no domínio customizado (o domínio padrão continua funcionando normalmente, o que ajuda a isolar que o problema é de roteamento, não do serviço em si). Edite a porta do domínio customizado para `80` manualmente se isso acontecer.

## Verificação

```bash
curl https://<domínio do backend>/api/v1/health
# {"status":"ok",...}

# Teste de ponta a ponta de um endpoint com fila (BullMQ + Redis):
curl -X POST https://<domínio do backend>/api/v1/images/ocr -F "file=@caminho/para/imagem.png"
# {"jobId": "..."}
curl https://<domínio do backend>/api/v1/images/ocr/<jobId>
# {"status":"completed","text":"..."}
```

Abrir `https://<domínio do frontend>` num navegador e testar um formulário de ponta a ponta também é uma boa confirmação final (confirma CORS, `VITE_API_URL` no build, e a UI real).

## Backup e restauração do banco (ADR-134)

Só o PostgreSQL precisa de backup: tem as contas, o histórico, os favoritos e os links encurtados. O Redis só guarda tarefas em andamento.

**Automático:** no painel do Railway, serviço **Postgres**, aba **Backups**, ligue a cópia diária. Confira de vez em quando se há cópias recentes.

**Cópia manual**, antes de uma migração ou mudança grande. O banco não tem endereço público, então o comando roda dentro do serviço:

```bash
umask 077
railway ssh -s Postgres -- 'pg_dump -U "$PGUSER" -d "$PGDATABASE" -Fc --no-owner --no-privileges | base64 -w 76' \
  | tr -d '\r' | base64 -d > banco.dump
```

O arquivo tem dados pessoais, como e-mails. Não coloque no repositório nem em pasta sincronizada, e apague quando não precisar mais.

**Testar a restauração** em um banco temporário, sem tocar na produção (pede `pg_restore` 18):

```bash
docker run -d --rm --name teste-backup --tmpfs /var/lib/postgresql \
  -e POSTGRES_PASSWORD=teste -e POSTGRES_DB=restaurado -p 127.0.0.1:5441:5432 postgres:18
sleep 10
PGPASSWORD=teste pg_restore -h 127.0.0.1 -p 5441 -U postgres -d restaurado \
  --no-owner --no-privileges --exit-on-error banco.dump
docker exec teste-backup psql -U postgres -d restaurado -c 'select count(*) from users'
docker stop teste-backup
```

**Restaurar em produção** apaga o que entrou depois da cópia. Prefira o botão de restaurar do painel do Railway. Com a cópia manual, restaure em um banco **novo**, confira, e só então aponte o `DATABASE_URL` do backend para ele.

Último teste de restauração: 2026-12-27, com todas as tabelas, índices e regras idênticos aos da produção.

## Domínio próprio

Configurado: `mil1utilidades.com.br` (Registro.br). Domínio raiz puro não é usado (limitação de CNAME no apex, ver `## Problemas reais encontrados`) — `www.` é o endereço principal do frontend.

- **backend**: `api.mil1utilidades.com.br` — Settings → Networking → Custom Domain no serviço backend, seguindo o registro CNAME + TXT que o Railway indicar.
- **frontend**: `www.mil1utilidades.com.br` — mesmo processo no serviço frontend. Depois de adicionar, **conferir a Target Port** (ver `## Problemas reais encontrados`) e atualizar `VITE_API_URL` (build argument) para `https://api.mil1utilidades.com.br/api/v1` — isso exige um rebuild completo do frontend, não só um restart.
- Depois de configurar o domínio do frontend, **voltar ao backend e atualizar `FRONTEND_URL`** para `https://www.mil1utilidades.com.br` (senão o CORS bloqueia o site novo, mesmo com tudo resolvendo e respondendo `200` — só percebido testando uma requisição OPTIONS de verdade com o header `Origin` do domínio novo).
- Domínio sem `www` (`mil1utilidades.com.br` puro) não redireciona para `www.` — decisão deliberada por enquanto (o recurso de redirecionamento do Registro.br exigiria remover o setup de DNS atual, ver `## Problemas reais encontrados`). Quem acessa sem `www` simplesmente não encontra o site.
