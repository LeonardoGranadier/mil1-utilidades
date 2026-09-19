# Mil1 Utilidades

Starter kit AI-ready do projeto Mil1 Utilidades.

## Claude Code
Comece por `CLAUDE.md`.

## Documento mestre
`SKILL.md` contém o contexto completo do produto, funcionalidades, arquitetura, segurança, roadmap e regras de continuidade.

## Estado
V0.1 (Fundação) e V0.2 (encurtador, upload seguro, OCR, TXT) concluídas. V0.3 (PDF) em andamento: juntar, selecionar páginas, imagem→PDF e PDF→imagem prontos (API+UI); falta comprimir PDF. Veja `ROADMAP.md` para o detalhamento.

## Rodando localmente
1. PostgreSQL rodando localmente (porta 5432), com um banco e um usuário criados para o projeto.
2. Tesseract OCR instalado no sistema: `sudo apt-get install tesseract-ocr tesseract-ocr-por tesseract-ocr-eng` (não é instalado por `npm install`).
3. poppler-utils instalado no sistema: `sudo apt-get install poppler-utils` (usado por `pdftoppm` em `POST /api/v1/pdf/to-image` — ADR-010).
4. Copie `.env.example` para `.env` na raiz (backend e frontend leem o mesmo arquivo) e ajuste `DATABASE_URL` com as credenciais reais.
5. Backend:
   ```
   cd backend
   npm install --legacy-peer-deps
   npx prisma migrate dev   # cria/atualiza as tabelas
   npm run start:dev        # porta API_PORT, padrão 3000
   ```
6. Frontend: `cd frontend && npm install --legacy-peer-deps && npm run dev` (porta padrão 5173).

`--legacy-peer-deps` contorna um bug conhecido do npm (arborist) ao resolver peer dependencies com as versões atuais do Nest/Vite; sem essa flag o `npm install` falha com `Cannot read properties of null (reading 'edgesOut')`.

`prisma migrate dev` exige que o usuário do banco tenha permissão `CREATEDB` (usado para o shadow database). Veja `docs/DATABASE.md`.
