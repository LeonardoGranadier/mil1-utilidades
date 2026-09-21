# ADR-026 — CI no GitHub Actions (lint + testes unitários + build)

**Status:** aceito

## Contexto

Uma auditoria geral pedida pelo usuário apontou que o projeto não tinha CI: 87% de cobertura no backend e 81% no frontend, mas nada rodava automaticamente a cada push/PR — os testes só rodavam quando alguém lembrava de rodar manualmente.

Antes de escrever o workflow, investigado o que `npm test` (backend, `*.spec.ts`, nominalmente "unitário") realmente precisa pra passar — não assumido que é hermético só porque tem `vi.fn()` espalhado. Achado real: a maioria dos specs mocka Prisma/filas/processos igual o esperado, **mas dois specs rodam uma transcrição de verdade** (`whisper-transcription.service.spec.ts`, `transcription-queue.service.spec.ts`) — usam um áudio de fala real (`test/fixtures/speech-sample.wav`) contra o `WhisperTranscriptionService` de verdade, sem mock, e esperam que o texto transcrito contenha "wikipedia". Precisam do binário `whisper-cli` compilado e do modelo `ggml-base.bin` (~148MB) de verdade — não é possível rodar `npm test` "green" sem esses dois presentes, confirmado testando localmente.

Já os specs de PDF/OCR/vídeo (que também tinham strings como "corrompido" nas mensagens de erro, achadas ao grepar por sinal de uso de binário real) mockam a camada de fila/processo — não chamam Tesseract/FFmpeg/Ghostscript/poppler-utils de verdade. Confirmado auditando todo `src/**/*.spec.ts` por uso de `test/fixtures/` (só os dois arquivos citados usam fixture real) antes de escrever o workflow, em vez de assumir.

## Decisão

- **`.github/workflows/ci.yml`**: dois jobs paralelos, `backend` e `frontend`, disparados em push pra `main` e em qualquer `pull_request`.
- **Backend**: `npm ci --legacy-peer-deps` (mesmo motivo do README — bug do npm/arborist com peer deps do Nest/Vite atual) → `npx prisma generate --config prisma7.config.ts` (só lê o schema, não precisa de `DATABASE_URL` real, confirmado no próprio `Dockerfile`) → `npm run lint` → `npm test` → `npm run build`.
  - **`whisper-cli` compilado via cache** (`actions/cache`, chave fixa na versão `v1.8.3`) — compila do zero só na primeira execução (ou se o cache expirar), mesmos comandos `cmake`/`git clone` do `backend/Dockerfile` (mesma versão testada no ADR-012, não a branch principal).
  - **Modelo `ggml-base.bin` também cacheado** — baixado da mesma URL do Hugging Face documentada no README, só na primeira execução.
- **Frontend**: `npm ci --legacy-peer-deps` → `npm run lint` → `npm test` → `npm run build`. Sem infraestrutura nenhuma — os 60 testes (Vitest + jsdom) já são herméticos (mock de `fetch`, nenhuma chamada de rede real).
- **Testes e2e (`npm run test:e2e`) explicitamente NÃO entram no CI.** Precisam de Postgres real, Redis real, e os 4 binários nativos restantes (Tesseract, FFmpeg, Ghostscript, poppler-utils) além do whisper.cpp já necessário pro unit — replicar isso é basicamente recriar a imagem Docker inteira dentro do runner do GitHub Actions a cada execução. Continuam rodando manualmente antes de deploy, como já era a prática do projeto (ver `docs/DEPLOY.md`).

## Motivo

- **Investigar antes de escrever o workflow, não assumir**: rodar `npm test` localmente e ler os specs revelou que "unitário" no nome do arquivo não significa hermético neste projeto — dois specs fazem I/O real com um binário externo. Escrever o CI sem essa investigação produziria um workflow vermelho na primeira execução (whisper-cli ausente no runner), gerando desconfiança no próprio CI logo de cara.
- **Cache do binário compilado e do modelo**: compilar whisper.cpp do zero (cmake + make) e baixar 148MB toda execução deixaria o CI lento (minutos) desnecessariamente — ambos são estáticos (mesma versão fixa, mesmo arquivo), então cachear é a escolha óbvia, sem trade-off real.
- **E2E fora do CI é uma escolha consciente de escopo, não uma omissão silenciosa**: replicar Postgres+Redis+4 binários nativos a mais é bem mais trabalho de infraestrutura (uma escala de complexidade diferente da simples compilação do whisper.cpp), e o projeto já tem uma prática estabelecida e documentada de testar e2e manualmente antes de cada deploy (`docs/DEPLOY.md`). Automatizar isso também é uma melhoria real, mas fica registrada como possível trabalho futuro, não decidida silenciosamente como "não vale a pena".

## Consequências

- Todo push em `main` e todo PR agora roda lint + testes + build dos dois projetos automaticamente — regressão de lógica, erro de tipo, ou build quebrado aparece antes de chegar em produção (Railway continua fazendo deploy automático a cada push em `main`, sem gate do CI bloqueando — ver observação abaixo).
- **CI não bloqueia deploy**: o Railway já redesenha a cada push em `main`, independente do resultado do GitHub Actions — não há um "gate" ligando os dois hoje. Se um push quebrar o CI, o deploy no Railway acontece do mesmo jeito. Conectar isso (exigir CI verde antes de mergear em `main`, ex. branch protection rule) é uma melhoria futura possível, não implementada aqui.
- **Cobertura de regressão real, mas parcial**: cobre lógica de serviço/controller (a maior parte dos 87%/81%), mas não cobre os fluxos completos ponta a ponta (upload real → fila real → resultado real) que só o e2e exercita. Um bug de integração (ex. o bug real do Redis sem autenticação, achado em produção nesta mesma sessão) não teria sido pego só pelo CI de unit — reforça que e2e manual antes de deploy continua necessário.
- Primeira execução do job `backend` é mais lenta (compila whisper.cpp do zero, baixa o modelo) — execuções seguintes usam o cache e ficam rápidas, exceto se o GitHub expirar o cache por inatividade (~7 dias sem uso).

## Revisão (mesmo dia) — a auditoria estática tinha lacunas reais, corrigidas pela primeira execução real

A primeira execução do workflow (contra o repositório real) falhou — 6 testes do backend e o job inteiro do frontend. A auditoria estática original (grep por uso de `test/fixtures/`) tinha dois pontos cegos reais, só descobertos porque o CI rodou de verdade contra um ambiente limpo (sem os binários/serviços já instalados neste ambiente de desenvolvimento, que mascaravam a dependência):

1. **Frontend inteiro falhava**: `src/services/api.ts` lança um erro no carregamento do módulo se `VITE_API_URL` não estiver definida. Em dev isso vem do `.env` compartilhado na raiz do monorepo (nunca commitado) — em CI esse arquivo não existe, e nada no workflow original definia a variável. Corrigido com `env: VITE_API_URL` no job `frontend` (valor fictício — os testes mockam `fetch`, nunca fazem chamada de rede real). Testado localmente renomeando o `.env` da raiz temporariamente (simulando exatamente a ausência do arquivo em CI) antes de restaurar — os 60 testes passam só com a env var.
2. **3 specs do backend estouravam timeout, não só os 2 já identificados**: `pdf-compress-queue.service.spec.ts` e `pdf-to-image-queue.service.spec.ts` também rodam contra infraestrutura real — não foram achados pela auditoria original porque constroem o PDF de teste em memória (`@cantoo/pdf-lib`), não lendo de `test/fixtures/` como os dois specs de transcrição, então o grep por "uso de fixture" não os pegou. Pior: **os 3 (incluindo os de transcrição) também precisam de Redis real** (comentário no próprio código-fonte do spec: "não mockar BullMQ, ADR-019/020") — sem isso, o job de fila nunca sai de "queued", e o teste estoura o timeout esperando "completed"/"failed" em vez de falhar rápido, o que mascarava se o binário nativo em si estava certo. Corrigido: `services: redis` (container de serviço do GitHub Actions, com healthcheck) + `env: REDIS_URL` no job `backend`, e `ghostscript`/`poppler-utils` adicionados via `apt-get` (Tesseract/FFmpeg continuam de fora — confirmado que nenhum spec "unitário" os invoca de verdade).

Lição registrada: **auditoria estática (grep) não substitui rodar de verdade contra um ambiente limpo** — o ambiente de desenvolvimento já tinha Redis, Ghostscript e poppler-utils instalados globalmente, o que fez os specs passarem localmente sem nunca expor a dependência que só apareceria num runner novo. A auditoria estática ajudou a reduzir o escopo do problema (não foi útil zero), mas não foi suficiente sozinha.
