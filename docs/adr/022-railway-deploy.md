# ADR-022 — Railway como plataforma de hospedagem (V1.0)

**Status:** aceito

## Contexto

Item "Deploy" do checklist de V1.0 (SKILL.md §44): nada existia (sem CI/CD, sem hospedagem decidida, sem domínio/HTTPS). O projeto precisa de um host capaz de rodar Docker com binários de sistema pesados (`ffmpeg`, `tesseract`, `ghostscript`, `poppler-utils`, `whisper-cli` — este último removido em produção, ver ADR-021), PostgreSQL e Redis — descarta hosts puramente estáticos/serverless para o backend (funções serverless têm limite de tempo de execução e não têm um processo Node persistente pra manter workers do BullMQ vivos entre requisições).

Decisão tomada com o usuário: **plataforma gerenciada** (menos configuração manual que um VPS puro), preferência confirmada por **Railway** entre as opções consideradas (Render, Fly.io).

## Decisão

Hospedar no Railway, com 4 serviços no mesmo projeto: **Postgres** (plugin gerenciado), **Redis** (plugin gerenciado), **backend** (Docker, a partir de `backend/Dockerfile`, já existente) e **frontend** (Docker, a partir de `frontend/Dockerfile`, build Vite servido por nginx, já existente). Sem domínio próprio por enquanto — usa os subdomínios `*.up.railway.app` gerados pelo Railway. Passo a passo completo em `docs/DEPLOY.md`.

## Motivo

- **Railway vs. Render vs. Fly.io**: Render tem preço mais previsível (tiers fixos), mas o custo-base sobe rápido com Postgres/Redis pagos à parte (~$20-30+/mês só de base) — alto para a escala de hobby deste projeto. Fly.io tem a computação mais barata, mas exige mais trabalho via CLI (`flyctl`/`fly.toml`) para o primeiro deploy. Railway: deploy direto do repo GitHub, Postgres/Redis em um clique, ~$5/mês de base — melhor equilíbrio entre velocidade pra ir ao ar e simplicidade operacional pra este estágio do projeto.
- **Cobrança por uso, sem limite de gasto padrão**: risco real de conta surpresa numa alta de tráfego ou um job com bug rodando em loop. Mitigado configurando um alerta/limite de uso no painel do Railway (passo 10 de `docs/DEPLOY.md`) — não elimina o risco, mas dá visibilidade antes de virar cobrança grande.
- **Reaproveita os Dockerfiles existentes (ADR-015) sem modificação**: `backend/Dockerfile` e `frontend/Dockerfile` já são multi-stage, já compilam `whisper-cli`/instalam os binários necessários, já fazem build do Vite com `VITE_API_URL` como build arg — o Railway builda a partir de Dockerfile diretamente, sem exigir reescrever nada pra um formato específico da plataforma (diferente de Nixpacks, que inferiria o build sozinho e poderia não reproduzir exatamente o que já foi testado com Docker Compose).
- **Migrations continuam manuais, nunca automáticas no boot** (decisão já registrada no ADR-015, preservada aqui): via `railway run --service backend npx prisma migrate deploy --config prisma7.config.ts`, equivalente direto do `docker compose run --rm backend npx prisma migrate deploy` já usado localmente — só troca a ferramenta (Railway CLI em vez do Docker Compose CLI), não a política.
- **`app.listen()` passou a respeitar `PORT` (além de `API_PORT`)**: Railway injeta essa variável dinamicamente por serviço; sem essa mudança em `src/main.ts`, o backend continuaria escutando numa porta fixa que o proxy do Railway poderia não alcançar. Compatível com dev/Docker Compose local (que não define `PORT`, então cai no `API_PORT` de sempre).

## Consequências

- **Sem CI/CD automatizado ainda** — cada deploy no Railway é acionado manualmente (push no `main` + redeploy no painel, ou deploy automático em push se configurado assim no serviço). Pipeline de CI (rodar testes antes de liberar deploy) fica para depois, se justificado (mesmo critério "conforme necessidade" do resto do projeto).
- **Sem domínio/HTTPS próprio ainda** — HTTPS já vem de fábrica nos subdomínios do Railway; domínio próprio é um passo futuro documentado em `docs/DEPLOY.md`, não bloqueia o primeiro deploy.
- **Depende da API paga da OpenAI em produção** (ADR-021) — sem isso, não haveria como rodar o whisper.cpp local no Railway sem reintroduzir a complexidade de infraestrutura que este ADR evitou (ver ADR-021 para o detalhe).
- Se o projeto crescer a ponto de precisar de múltiplas instâncias do backend, revisar: rate limiting distribuído (item já em aberto no ROADMAP, condicionado a essa mesma necessidade) e o `HeavyJobStore`/`useJobStatusPolling` em memória (ADR-019/ADR-020) — hoje assumem um único processo backend.
