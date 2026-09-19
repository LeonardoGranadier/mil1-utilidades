# Mil1 Utilidades

Starter kit AI-ready do projeto Mil1 Utilidades.

## Claude Code
Comece por `CLAUDE.md`.

## Documento mestre
`SKILL.md` contém o contexto completo do produto, funcionalidades, arquitetura, segurança, roadmap e regras de continuidade.

## Estado
V0.1 — Fundação concluída. V0.2 em andamento: encurtador de links com API completa (`POST /api/v1/links`, `GET /api/v1/links/:code`), Prisma + PostgreSQL (ADR-007); falta a UI no frontend. Veja `ROADMAP.md` para o detalhamento.

## Rodando localmente
1. PostgreSQL rodando localmente (porta 5432), com um banco e um usuário criados para o projeto.
2. Copie `.env.example` para `.env` na raiz (backend e frontend leem o mesmo arquivo) e ajuste `DATABASE_URL` com as credenciais reais.
3. Backend:
   ```
   cd backend
   npm install --legacy-peer-deps
   npx prisma migrate dev   # cria/atualiza as tabelas
   npm run start:dev        # porta API_PORT, padrão 3000
   ```
4. Frontend: `cd frontend && npm install --legacy-peer-deps && npm run dev` (porta padrão 5173).

`--legacy-peer-deps` contorna um bug conhecido do npm (arborist) ao resolver peer dependencies com as versões atuais do Nest/Vite; sem essa flag o `npm install` falha com `Cannot read properties of null (reading 'edgesOut')`.

`prisma migrate dev` exige que o usuário do banco tenha permissão `CREATEDB` (usado para o shadow database). Veja `docs/DATABASE.md`.
