# Mil1 Utilidades

[![CI](https://github.com/LeonardoGranadier/mil1-utilidades/actions/workflows/ci.yml/badge.svg)](https://github.com/LeonardoGranadier/mil1-utilidades/actions/workflows/ci.yml)

Starter kit AI-ready do projeto Mil1 Utilidades.

## Claude Code
Comece por `CLAUDE.md`.

## Documento mestre
`SKILL.md` contém o contexto completo do produto, funcionalidades, arquitetura, segurança, roadmap e regras de continuidade.

## Estado
V0.1, V0.2, V0.3 (PDF) e V0.4 (mídia) concluídas. Próximos passos ("Depois" no `ROADMAP.md`: infraestrutura, contas, web pública, mobile) dependem de necessidade real, não são automáticos. Veja `ROADMAP.md` para o detalhamento.

## Rodando localmente
1. PostgreSQL rodando localmente (porta 5432), com um banco e um usuário criados para o projeto.
2. Tesseract OCR instalado no sistema: `sudo apt-get install tesseract-ocr tesseract-ocr-por tesseract-ocr-eng` (não é instalado por `npm install`).
3. poppler-utils instalado no sistema: `sudo apt-get install poppler-utils` (usado por `pdftoppm` em `POST /api/v1/pdf/to-image` — ADR-010).
4. Ghostscript instalado no sistema: `sudo apt-get install ghostscript` (usado por `gs` em `POST /api/v1/pdf/compress` — ADR-011).
5. FFmpeg instalado no sistema: `sudo apt-get install ffmpeg` (usado em `POST /api/v1/media/extract-audio` e demais ferramentas de mídia da V0.4).
6. whisper.cpp instalado no sistema (`sudo apt-get install whisper.cpp`, binário `whisper-cli`) e o modelo baixado manualmente (não vem no pacote nem por `npm install`, ~148MB, licenciamento/tamanho):
   ```
   mkdir -p backend/models
   curl -sSL -o backend/models/ggml-base.bin \
     https://huggingface.co/ggerganov/whisper.cpp/resolve/main/ggml-base.bin
   ```
   Usado em `POST /api/v1/audio/transcribe` (ADR-012 — local em desenvolvimento, API paga reservada para produção). Caminho configurável via `WHISPER_MODEL_PATH`.
7. Redis rodando localmente (porta 6379) — usado pela fila de transcrição (BullMQ, ADR-019). Duas opções, sem precisar do compose inteiro:
   ```
   sudo apt-get install redis-server   # opção 1: pacote do sistema
   # ou
   sudo docker run -d --name mil1-redis -p 6379:6379 redis:7-alpine   # opção 2: container avulso
   ```
8. Copie `.env.example` para `.env` na raiz (backend e frontend leem o mesmo arquivo) e ajuste `DATABASE_URL` com as credenciais reais.
9. Backend:
   ```
   cd backend
   npm install --legacy-peer-deps
   npx prisma migrate dev   # cria/atualiza as tabelas
   npm run start:dev        # porta API_PORT, padrão 3000
   ```
10. Frontend: `cd frontend && npm install --legacy-peer-deps && npm run dev` (porta padrão 5173).

`--legacy-peer-deps` contorna um bug conhecido do npm (arborist) ao resolver peer dependencies com as versões atuais do Nest/Vite; sem essa flag o `npm install` falha com `Cannot read properties of null (reading 'edgesOut')`.

`prisma migrate dev` exige que o usuário do banco tenha permissão `CREATEDB` (usado para o shadow database). Veja `docs/DATABASE.md`.

## Rodando com Docker (alternativa — ADR-015)

Testado de ponta a ponta (health, banco de dados, OCR/Tesseract, transcrição/whisper.cpp, compressão/Ghostscript, extração de áudio/FFmpeg — todos confirmados funcionando dentro dos containers).

1. Baixe o modelo do whisper.cpp uma vez (mesmo arquivo do setup manual, ~148MB — não entra na imagem):
   ```
   mkdir -p backend/models
   curl -sSL -o backend/models/ggml-base.bin \
     https://huggingface.co/ggerganov/whisper.cpp/resolve/main/ggml-base.bin
   ```
2. Defina `POSTGRES_PASSWORD`, `GOTENBERG_PASSWORD`, `PDF_TO_WORD_PASSWORD` e `JWT_SECRET` no `.env` da raiz (modelo em `.env.example`; gere com `openssl rand -hex 24`). Sem elas o compose para com um aviso.
3. `docker compose up --build` — sobe PostgreSQL (porta 5433 no host — 5432 fica livre para uma instância local, se houver), Redis (sem porta exposta ao host — só o backend precisa alcançar, via rede interna do Docker; ADR-019), backend (porta 3000; compila `whisper-cli` da fonte + Tesseract/poppler-utils/Ghostscript/FFmpeg via apt) e frontend (porta 5175; build Vite servido por nginx).
4. Na primeira vez (banco vazio), aplique as migrations: `docker compose run --rm backend npx prisma migrate deploy --config prisma7.config.ts`.
5. Frontend em `http://localhost:5175`, API em `http://localhost:3000/api/v1`.

As portas do host (5433, 5175) não são as portas "padrão" (5432, 5173) de propósito — evita colidir com instâncias locais já rodando. Ajuste `docker-compose.yml` se preferir outras.

Não roda migrations automaticamente no boot do container — decisão deliberada (nunca migrar um banco como efeito colateral silencioso).

## Deploy

Hospedado no Railway (ADR-022) — passo a passo completo em `docs/DEPLOY.md`.

## Licença e políticas

Código sob [licença MIT](LICENSE). [Política de privacidade](docs/PRIVACY.md) e [termos de uso](docs/TERMS.md) (ADR-024).
