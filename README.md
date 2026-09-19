# Mil1 Utilidades

Starter kit AI-ready do projeto Mil1 Utilidades.

## Claude Code
Comece por `CLAUDE.md`.

## Documento mestre
`SKILL.md` contém o contexto completo do produto, funcionalidades, arquitetura, segurança, roadmap e regras de continuidade.

## Estado
V0.1 — Fundação concluída: backend NestJS (`backend/`) e frontend React+Vite (`frontend/`) inicializados, `GET /api/v1/health` implementado e consumido pelo frontend, CORS explícito e filtro global de erros configurados. Veja `ROADMAP.md` para o detalhamento.

## Rodando localmente
1. Copie `.env.example` para `.env` na raiz (backend e frontend leem o mesmo arquivo).
2. Backend: `cd backend && npm install --legacy-peer-deps && npm run start:dev` (porta `API_PORT`, padrão 3000).
3. Frontend: `cd frontend && npm install --legacy-peer-deps && npm run dev` (porta padrão 5173).

`--legacy-peer-deps` contorna um bug conhecido do npm (arborist) ao resolver peer dependencies com as versões atuais do Nest/Vite; sem essa flag o `npm install` falha com `Cannot read properties of null (reading 'edgesOut')`.
