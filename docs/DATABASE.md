# Banco de Dados

PostgreSQL é a decisão atual para dados estruturados.

Arquivos grandes não devem ficar diretamente no banco por padrão.

ORM: Prisma (ADR-007). Schema em `backend/prisma/schema.prisma`, migrations em `backend/prisma/migrations/`.

## Implementado

### `short_links`
| campo | tipo | notas |
|---|---|---|
| id | serial | PK |
| code | text | único, gerado pela aplicação (`generateShortCode`) |
| original_url | text | |
| user_id | int? | opcional — contas de usuário ainda não existem |
| created_at | timestamp | default now() |
| expires_at | timestamp? | opcional |
| active | boolean | default true |

### `link_clicks`
| campo | tipo | notas |
|---|---|---|
| id | serial | PK |
| short_link_id | int | FK → short_links, `ON DELETE CASCADE` |
| clicked_at | timestamp | default now() |

## Rodando migrations

```
cd backend
npx prisma migrate dev --name <descricao>
```

Requer `DATABASE_URL` (raiz `.env`) e que o usuário do banco tenha `CREATEDB` (shadow database usado pelo `migrate dev`).
