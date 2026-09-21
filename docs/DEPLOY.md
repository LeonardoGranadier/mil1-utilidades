# Deploy (Railway)

Decisão registrada em ADR-022. Sem domínio próprio ainda — usa os subdomínios `*.up.railway.app` gerados pelo Railway. **Já em produção**, testado de ponta a ponta (ver `## Verificação` no final).

## Serviços

- **Postgres** — plugin gerenciado do Railway.
- **Redis** — plugin gerenciado do Railway.
- **backend** — Docker, root directory `backend/` (usa `backend/Dockerfile`, já existente).
- **frontend** — Docker, root directory `frontend/` (usa `frontend/Dockerfile`, já existente — build Vite servido por nginx).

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
     ```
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

## Transcrição em produção (ADR-021)

`TRANSCRIPTION_PROVIDER=openai` (configurado no passo 4) troca o motor de transcrição do whisper.cpp local para a API paga da OpenAI — resolve o problema de levar o modelo de ~148MB (`backend/models/ggml-base.bin`, usado só em dev via volume do Docker Compose) para o Railway, que não tem um equivalente direto de bind-mount de um caminho do host. Sem essa variável (ou com qualquer valor diferente de `openai`, incluindo erro de digitação), o backend tenta usar whisper.cpp local — que falha no Railway por falta do modelo.

## Problemas reais encontrados (primeiro deploy)

Tudo isso aconteceu de verdade configurando este projeto — vale ler antes de repetir o processo:

- **Mudanças no canvas ficam pendentes até clicar "Deploy"**: criar serviços, deletar um serviço, editar variáveis — nada disso é aplicado na hora. Um "Apply N changes" no topo da tela é o sinal de que existe algo pendente. A CLI (`railway status`, `railway link`) só enxerga o estado **aplicado**, então enquanto houver mudanças pendentes ela mostra dados desatualizados/confusos (ex.: um serviço deletado no rascunho ainda aparecia na CLI, e serviços recém-criados não apareciam).
- **Um serviço automático pode sobrar do primeiro clique em "Deploy from GitHub repo"**: se o Railway criar um serviço sozinho antes de você configurar o root directory, ele faz build da raiz do repo (sem `Dockerfile` lá) e falha. Apague esse serviço extra — não tente consertar a root directory dele, é mais simples recriar do zero apontando pra pasta certa.
- **Campo "Start Command" ≠ "Healthcheck Path"**: são campos diferentes na interface; colar o caminho do healthcheck (`/api/v1/health`) no campo errado ("Start Command") faz o Railway tentar executar esse caminho como se fosse o processo principal do container, e o deploy falha com "The executable ... could not be found". Resolvido definindo o healthcheck via `backend/railway.json` (arquivo versionado) em vez de mexer nesse campo pela interface.
- **`railway run` não alcança bancos/serviços internos do Railway**: o comando roda **localmente**, só injeta variáveis de ambiente — não dá acesso à rede privada onde `postgres.railway.internal`/`redis.railway.internal` vivem. Para rodar comandos que precisam dessa rede (como `prisma migrate deploy`), use `railway ssh --service <nome>` para abrir um shell dentro do container real, e rode o comando de lá.
- **Erro de digitação em nomes E valores de variável, duas vezes**: `OPNAI_API_KEY` (faltando o "E") em vez de `OPENAI_API_KEY`, e depois o valor certo mas com um erro de digitação também (`opnai` em vez de `openai` em `TRANSCRIPTION_PROVIDER`). Também aconteceu de o **valor** de uma variável acabar contendo `NOME_DA_VARIAVEL=valor` inteiro colado, em vez de só o valor — a OpenAI rejeitou com "Incorrect API key provided: OPENAI_A...", o que expôs o erro (o valor enviado começava com o nome da variável, não com `sk-`). Confira cada nome e valor com atenção depois de digitar.
- **Nome da variável do Redis ficou `REDIS`, não `REDIS_URL`**: ao usar o autocomplete de referência (`${{`), o campo de **nome** da variável não é preenchido sozinho — só o valor. Escrever o nome errado (mesmo com o valor certo referenciado) faz o código não encontrar a variável (lê `process.env.REDIS_URL`, que fica `undefined`) e cair num padrão (`redis://localhost:6379`) que não existe no container — a fila trava tentando conectar pra sempre, sem erro nem timeout visível pro cliente (esse era, na verdade, **também** um bug real no próprio código: a função de conexão do Redis nunca extraía usuário/senha da URL, então mesmo com o nome certo a autenticação falharia contra o Redis do Railway, que exige senha — corrigido em `backend/src/common/queue/redis-connection.ts`).
- **Múltiplos projetos com nomes parecidos**: o Railway dá nomes aleatórios aos projetos (`perceptive-renewal`, `kind-inspiration`...) — fácil de perder o fio caso mais de um exista na conta. Conferir sempre o ID do projeto na URL do navegador (`railway.com/project/<id>`) contra o que a CLI reporta, se algo parecer inconsistente.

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

## Domínio próprio

Ainda não decidido (V1.0). Quando houver um domínio: Settings → Networking → Custom Domain em cada serviço (backend e frontend), apontar o DNS conforme instruído pelo próprio painel do Railway, e atualizar `FRONTEND_URL`/`VITE_API_URL` para os novos domínios.
