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
| user_id | int? | opcional, sem FK real ainda — contas existem desde o ADR-040, mas "gerenciar meus links" (§36) não foi implementado; campo reservado desde a fundação do projeto |
| created_at | timestamp | default now() |
| expires_at | timestamp? | opcional |
| active | boolean | default true |

### `link_clicks`
| campo | tipo | notas |
|---|---|---|
| id | serial | PK |
| short_link_id | int | FK → short_links, `ON DELETE CASCADE` |
| clicked_at | timestamp | default now() |

### `users` (ADR-040)
Login opcional via Google OAuth — só pra sincronizar favoritos/histórico entre aparelhos (SKILL.md §36/§37). Sem senha nenhuma armazenada (autenticação inteira delegada ao Google).

| campo | tipo | notas |
|---|---|---|
| id | serial | PK |
| google_id | text | único, `sub` do perfil do Google — identidade estável (e-mail pode mudar) |
| email | text | único |
| name | text | |
| avatar_url | text? | |
| created_at | timestamp | default now() |

### `favorites` (ADR-040)
| campo | tipo | notas |
|---|---|---|
| id | serial | PK |
| user_id | int | FK → users, `ON DELETE CASCADE` |
| tool_id | text | formato `"categoriaId/ferramentaId"` — mesmo formato do hash de navegação (ADR-025) e da versão local em `localStorage` (ADR-039) |
| created_at | timestamp | default now() |

Único por `(user_id, tool_id)` — favoritar duas vezes a mesma ferramenta não duplica linha.

### `history_entries` (ADR-040)
| campo | tipo | notas |
|---|---|---|
| id | serial | PK |
| user_id | int | FK → users, `ON DELETE CASCADE` |
| tool_id | text | mesmo formato de `favorites.tool_id` |
| visited_at | timestamp | atualizado a cada revisita — não é 1 linha por visita |

Único por `(user_id, tool_id)` — revisitar atualiza `visited_at` em vez de inserir outra linha. Poda para as últimas 15 entradas por usuário é feita pelo `SyncService`, não por uma constraint do banco.

**Exclusão de conta**: `DELETE` em `users` já apaga `favorites`/`history_entries` em cascata (constraint do banco) — não precisa de lógica de aplicação pra limpar os dois separadamente.

## Rodando migrations

```
cd backend
npx prisma migrate dev --name <descricao>
```

Requer `DATABASE_URL` (raiz `.env`) e que o usuário do banco tenha `CREATEDB` (shadow database usado pelo `migrate dev`).
