# ADR-007 — Prisma como ORM

**Status:** aceito

## Contexto

O encurtador de links (V0.2) é a primeira funcionalidade que precisa de persistência real em PostgreSQL. SKILL.md §31 exige registrar a escolha do ORM em vez de assumi-la silenciosamente.

Opções avaliadas: Prisma, TypeORM, Drizzle.

## Decisão

Prisma (`prisma` CLI + `@prisma/client`, pinados na mesma versão — `7.10.0` — para evitar o CLI resolver para uma release candidate via a tag `latest`).

## Motivo

- Schema declarativo (`prisma/schema.prisma`) e migrations geradas automaticamente (`prisma migrate dev`), boa didática para o objetivo educacional do projeto.
- Type-safety forte end-to-end sem escrever tipos manualmente.
- Mais usado em projetos NestJS+Postgres novos atualmente, o que ajuda o aprendizado (documentação/exemplos abundantes).

## Consequências

- Prisma 7 exige um **driver adapter** explícito em runtime (`@prisma/adapter-pg`); o `datasource.url` do schema só é lido pelo CLI (migrations), não pelo `PrismaClient` em produção. Ver `src/prisma/prisma.service.ts`.
- O gerador do client (`prisma generate`) precisa escrever dentro de `backend/src/` (`src/generated/prisma`) porque `tsconfig.build.json` usa `rootDir: "./src"`; gerar fora disso quebra o build do Nest.
- `prisma init` (CLI atual) cria pastas de "skills" para assistentes de IA (`.claude/skills/`, `.agents/skills/`, `.windsurf/skills/`) e `skills-lock.json` — removidas manualmente, não fazem parte da arquitetura do projeto.
- O CLI (`prisma`, devDependency) traz `mysql2` e `deepmerge-ts` como dependências transitivas (suporte multi-banco do CLI), com vulnerabilidades altas conhecidas. Não são usadas em runtime (`@prisma/client` não depende delas) nem por nosso banco (só usamos PostgreSQL). Risco aceito e documentado; reavaliar a cada atualização do Prisma.
- Migrations exigem que o usuário do banco tenha `CREATEDB` (shadow database usado pelo `prisma migrate dev` para calcular diffs).
