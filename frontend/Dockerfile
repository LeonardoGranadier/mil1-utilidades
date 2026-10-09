# Imagens base pelo espelho público da AWS (mesmas imagens oficiais do
# Docker Hub): o builder do Railway levou 429 do Docker Hub repetidas
# vezes em 2026-10-09, travando o deploy (ver docs/DEPLOY.md).
FROM public.ecr.aws/docker/library/node:22-bookworm-slim AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --legacy-peer-deps
COPY . .
# Vite embute VITE_* no bundle em tempo de build — precisa vir como ARG, não
# dá pra trocar depois só reiniciando o container (ADR-015).
ARG VITE_API_URL=http://localhost:3000/api/v1
ENV VITE_API_URL=$VITE_API_URL
RUN npm run build

FROM public.ecr.aws/docker/library/nginx:1.27-alpine
COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
