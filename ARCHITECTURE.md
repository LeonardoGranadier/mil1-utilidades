# Arquitetura

```text
React Web ─────┐
               ├── REST API / NestJS ── Services ── PostgreSQL
React Native ──┘                         │
                                        ├── FFmpeg
                                        ├── OCR
                                        └── Transcrição
```

Backend modular. Padrão preferido: `Controller → Service → persistência/integração`.

Prefixo planejado da API: `/api/v1`.

Uploads: receber → validar → temporário → processar → entregar → apagar.

Jobs/workers entram somente quando medições demonstrarem necessidade.

Consulte `SKILL.md` para o contexto completo.
