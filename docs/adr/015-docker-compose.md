# ADR-015 — Docker Compose como alternativa ao setup manual

**Status:** aceito (implementação **não verificada de ponta a ponta** — Docker não está instalado neste ambiente de desenvolvimento; ver "Consequências")

## Contexto

SKILL.md §42 lista Docker como item de V0.5, "somente conforme necessidade" — não deve ser adicionado por padrão. O usuário pediu explicitamente para avançar em V0.5; entre os 7 itens listados (Redis, BullMQ, workers, rate limiting avançado, observabilidade, Docker, armazenamento externo), Docker foi escolhido sem perguntar qual porque é o único que não depende de adivinhar tráfego/escala real — os outros seis são decisões de capacidade que exigiriam inventar um cenário de produção inexistente. Docker resolve uma dor já concreta e visível: o setup manual do README tem 6 dependências de sistema (PostgreSQL, Tesseract, poppler-utils, Ghostscript, FFmpeg, whisper.cpp + download manual do modelo).

## Decisão

`docker-compose.yml` na raiz com 3 serviços: `postgres` (imagem oficial 18), `backend` (`backend/Dockerfile`, multi-stage) e `frontend` (`frontend/Dockerfile`, build Vite + nginx servindo estático). Documentado como **alternativa** ao setup manual no README — o setup manual continua existindo e documentado, não foi removido.

`backend/Dockerfile`: 3 estágios — `whisper-builder` compila `whisper-cli` a partir do código-fonte (GitHub, `cmake`), `build` roda `npm ci --legacy-peer-deps` + `prisma generate` + `nest build`, `runtime` instala só os binários necessários via apt (Tesseract, poppler-utils, Ghostscript, FFmpeg) e copia o `whisper-cli` compilado do primeiro estágio.

## Motivo

- **whisper.cpp compilado da fonte, não via apt**: o ambiente de dev roda Ubuntu 26.04 "resolute" (bem recente), onde `whisper.cpp` está disponível em `universe`. Uma imagem Docker baseada nesse Ubuntu específico seria frágil (release muito nova, imagem base pode não existir de forma estável no Docker Hub). Compilar da fonte com `cmake` funciona em qualquer base Debian/Ubuntu razoável, sem depender de qual pacote está disponível em qual repositório — mesmo trade-off de portabilidade que já levou a escolher `whisper.cpp` (binário nativo, sem Python) em vez do pacote Python no ADR-012.
- **Sem `.env` dentro da imagem**: `prisma7.config.ts` e `app.module.ts` leem um `.env` compartilhado na raiz do monorepo via caminho relativo — isso só existe no ambiente de dev local, não faz sentido copiar segredos para dentro de uma imagem Docker. Confirmado testando (backend real, compilado, rodando só com variáveis de ambiente do shell, sem nenhum arquivo `.env` presente) que tanto `ConfigModule` quanto `prisma7.config.ts` não quebram com o arquivo ausente — dependem só de `process.env`, que o `docker-compose.yml` popula diretamente via `environment:`. Mesma lógica confirmada para `prisma generate`: não precisa de conexão real com o banco, só do schema.
- **Modelo do whisper.cpp como volume, não na imagem**: mesma decisão do ADR-012 (não versionar/embutir o `.bin` de ~148MB) — montado read-only em `/app/models`, baixado manualmente uma vez (documentado no README), fora da imagem.
- **`VITE_API_URL` como build `ARG`, não variável de runtime**: Vite embute `import.meta.env.VITE_*` no bundle JS em tempo de build — não dá para mudar depois só reiniciando o container, precisa ser um `ARG` do Dockerfile.
- **`prisma migrate deploy`, não `migrate dev`, para o container**: `migrate dev` precisa de permissão `CREATEDB` para o shadow database (documentado em `docs/DATABASE.md` para o setup manual); `migrate deploy` não precisa de shadow database e é o comando apropriado para aplicar migrations já existentes sem interatividade — mais adequado a um container.

## Consequências

- **Não testado de ponta a ponta**: Docker não está instalado neste ambiente (`docker: command not found`) — não pude rodar `docker compose build`/`up` para confirmar que os Dockerfiles realmente buildam e o app sobe corretamente. O que FOI verificado empiricamente antes de escrever os arquivos: (1) `npx prisma generate --config prisma7.config.ts` funciona sem `DATABASE_URL` setada e sem `.env` presente; (2) o backend compilado (`node dist/main`) inicia corretamente só com variáveis de ambiente do shell, sem nenhum `.env` no disco. O resto (build do whisper.cpp via cmake dentro do container, build do frontend, integração dos 3 serviços via `docker-compose.yml`) é baseado em padrões Docker bem estabelecidos, mas não foi confirmado rodando de verdade — **precisa ser validado assim que Docker estiver disponível**, antes de considerar este ADR "aceito" na prática (SKILL.md exige testar comportamento real antes de confiar em código não verificado).
- Migrations não rodam automaticamente no boot do container — decisão deliberada (nunca migrar um banco compartilhado como efeito colateral silencioso de subir o container). Precisa rodar `docker compose run --rm backend npx prisma migrate deploy` manualmente na primeira vez (documentado no README).
- `FRONTEND_URL`/`VITE_API_URL` fixos em `localhost` no `docker-compose.yml` — funciona para rodar tudo na mesma máquina; um deploy real (múltiplas máquinas/domínio público) exigiria ajustar essas variáveis, fora do escopo desta decisão.
