# Imagens base pelo espelho público da AWS (mesmas imagens oficiais do
# Docker Hub): o builder do Railway levou 429 do Docker Hub repetidas
# vezes em 2026-10-09, travando o deploy (ver docs/DEPLOY.md).
# whisper.cpp (ADR-012) não tem pacote apt em toda base Debian/Ubuntu —
# compilado a partir da fonte aqui para não depender da versão específica
# do Ubuntu 26.04 "resolute" usada no ambiente de desenvolvimento (ADR-015).
FROM public.ecr.aws/docker/library/node:22-bookworm-slim AS whisper-builder
RUN apt-get update && apt-get install -y --no-install-recommends \
      build-essential cmake git ca-certificates \
    && rm -rf /var/lib/apt/lists/*
# Versão fixa (v1.8.3): a mesma testada manualmente no ADR-012 (pacote apt
# do ambiente de dev). Não seguir a branch principal — evita quebrar
# silenciosamente com uma versão nunca testada de verdade.
# BUILD_SHARED_LIBS=OFF: por padrão o cmake gera whisper-cli linkado
# dinamicamente contra libwhisper.so.1/libggml*.so — copiar só o binário
# pro estágio final falha em runtime ("cannot open shared object file",
# confirmado testando). Estático evita ter que rastrear/copiar cada .so.
RUN git clone --branch v1.8.3 --depth 1 https://github.com/ggerganov/whisper.cpp.git /tmp/whisper.cpp \
    && cmake -B /tmp/whisper.cpp/build -S /tmp/whisper.cpp -DCMAKE_BUILD_TYPE=Release -DBUILD_SHARED_LIBS=OFF \
    && cmake --build /tmp/whisper.cpp/build --config Release -j"$(nproc)"

FROM public.ecr.aws/docker/library/node:22-bookworm-slim AS build
WORKDIR /app
COPY package.json package-lock.json ./
# --legacy-peer-deps: mesmo motivo do README (bug conhecido do npm/arborist
# resolvendo peer deps das versões atuais do Nest/Vite).
RUN npm ci --legacy-peer-deps
COPY . .
# Não precisa de DATABASE_URL de verdade: `generate` só lê o schema, não
# conecta no banco (confirmado testando antes de escrever este Dockerfile).
RUN npx prisma generate --config prisma7.config.ts
RUN npm run build

FROM public.ecr.aws/docker/library/node:22-bookworm-slim AS runtime
RUN apt-get update && apt-get install -y --no-install-recommends \
      tesseract-ocr tesseract-ocr-por tesseract-ocr-eng \
      poppler-utils ghostscript ffmpeg ca-certificates \
    && rm -rf /var/lib/apt/lists/*
COPY --from=whisper-builder /tmp/whisper.cpp/build/bin/whisper-cli /usr/local/bin/whisper-cli
WORKDIR /app
COPY --from=build /app/dist ./dist
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/package.json ./package.json
COPY --from=build /app/prisma ./prisma
# Precisa estar na imagem para `prisma migrate deploy` funcionar em runtime
# (ex.: `docker compose run backend npx prisma migrate deploy`) — sem ele,
# o Prisma CLI não sabe onde está a DATABASE_URL (confirmado testando: sem
# este arquivo, falha com "datasource.url property is required").
COPY --from=build /app/prisma7.config.ts ./prisma7.config.ts
# Modelo do whisper.cpp (~148MB) NÃO entra na imagem — licenciamento/tamanho
# (ADR-012), montado como volume em /app/models pelo docker-compose.yml (dev)
# ou substituído pela API paga da OpenAI em produção (TRANSCRIPTION_PROVIDER,
# ADR-021).
EXPOSE 3000
# Migrations NÃO rodam automaticamente aqui (decisão deliberada, ADR-015) —
# `prisma migrate deploy` continua sendo um passo manual e explícito, nunca
# um efeito colateral silencioso do boot do container.
CMD ["node", "dist/main"]
