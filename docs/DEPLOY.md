# Deploy (Railway)

Decisão registrada em ADR-022. Sem domínio próprio ainda — usa os subdomínios `*.up.railway.app` gerados pelo Railway.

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
   - Variáveis de ambiente do serviço:
     ```
     NODE_ENV=production
     DATABASE_URL=${{Postgres.DATABASE_URL}}
     REDIS_URL=${{Redis.REDIS_URL}}
     TRANSCRIPTION_PROVIDER=openai
     OPENAI_API_KEY=<sua key, marcada como "secret" no painel>
     FRONTEND_URL=http://localhost
     ```
     (`${{Postgres.DATABASE_URL}}`/`${{Redis.REDIS_URL}}` são referências a variáveis de outro serviço no mesmo projeto — conferir o nome exato de cada variável na aba "Variables" do respectivo plugin, pode diferir um pouco da sintaxe acima dependendo da versão do painel.)
     `FRONTEND_URL` fica provisório por enquanto — atualizado no passo 7.
   - Healthcheck path (`/api/v1/health`) já vem configurado via `backend/railway.json` (config-as-code, lido automaticamente pelo Railway) — não precisa achar o campo certo na interface do painel, que muda de versão pra versão.
5. Em Settings → Networking do serviço backend, gerar um domínio público ("Generate Domain"). Anotar a URL gerada (ex.: `mil1-backend-production.up.railway.app`).
6. Adicionar outro serviço a partir do mesmo repo para o **frontend**:
   - Root directory: `frontend`
   - Build argument: `VITE_API_URL=https://<domínio do backend do passo 5>/api/v1`
   - Gerar um domínio público para este serviço também.
   - Confirmar em Settings → Networking que a porta de destino é `80` (o `nginx` do `frontend/Dockerfile` escuta em 80 via `EXPOSE 80` — o Railway costuma detectar isso automaticamente a partir do Dockerfile, mas vale confirmar).
7. Voltar ao serviço backend e atualizar `FRONTEND_URL` para a URL real do frontend (`https://<domínio do frontend>`) — precisa bater exatamente com a origem usada pelo navegador, é o que o CORS (`app.enableCors`, `src/main.ts`) valida. Fazer o backend redeployar depois da mudança.
8. **Migrations — passo manual e deliberado** (ADR-015: nunca automático no boot do container, mesma regra do Docker Compose local):
   ```bash
   npm install -g @railway/cli   # uma vez só
   railway login
   railway link                 # escolher o projeto criado no passo 1
   railway run --service backend npx prisma migrate deploy --config prisma7.config.ts
   ```
   Repetir esse último comando sempre que uma migration nova for adicionada ao schema.
9. Verificar:
   - `curl https://<domínio do backend>/api/v1/health` → `{"status":"ok",...}`
   - Abrir `https://<domínio do frontend>` num navegador e testar um formulário de ponta a ponta (ex.: OCR) contra o backend real.
10. Configurar um limite/alerta de gasto no Railway (conta → Usage/Billing) — o plano é cobrado por uso, sem limite padrão.

## Transcrição em produção (ADR-021)

`TRANSCRIPTION_PROVIDER=openai` (configurado no passo 4) troca o motor de transcrição do whisper.cpp local para a API paga da OpenAI — resolve o problema de levar o modelo de ~148MB (`backend/models/ggml-base.bin`, usado só em dev via volume do Docker Compose) para o Railway, que não tem um equivalente direto de bind-mount de um caminho do host. Sem essa variável (ou com qualquer valor diferente de `openai`), o backend tentaria usar whisper.cpp local — que falharia no Railway por falta do modelo. **Não esquecer de configurá-la.**

## Domínio próprio

Ainda não decidido (V1.0). Quando houver um domínio: Settings → Networking → Custom Domain em cada serviço (backend e frontend), apontar o DNS conforme instruído pelo próprio painel do Railway, e atualizar `FRONTEND_URL`/`VITE_API_URL` para os novos domínios.
