# Roadmap

Status: `[ ] planejado` · `[-] em andamento` · `[x] concluído`

## V0.1 — Fundação
- [x] Git
- [x] NestJS + TypeScript
- [x] React + TypeScript
- [x] `.env.example`
- [x] `GET /api/v1/health`
- [x] frontend ↔ API
- [x] erros iniciais

## V0.2
- [x] Encurtador (API + UI)
- [x] Upload seguro (`POST /api/v1/images/upload`, validação por magic bytes)
- [x] OCR (`POST /api/v1/images/ocr`, Tesseract nativo — ADR-008)
- [x] TXT (`downloadTextFile` conectado à UI de OCR)

## V0.3
- [x] Juntar PDF (API + UI, `POST /api/v1/pdf/merge` — ADR-009)
- [x] Selecionar páginas (API + UI, `POST /api/v1/pdf/select-pages`)
- [x] Separar PDF em múltiplos arquivos (API + UI, `POST /api/v1/pdf/split` — jszip, ADR-014)
- [x] Comprimir PDF (API + UI, `POST /api/v1/pdf/compress` — Ghostscript, ADR-011)
- [x] Imagem → PDF (API + UI, `POST /api/v1/pdf/from-image` — apenas JPEG/PNG)
- [x] PDF → imagem (API + UI, `POST /api/v1/pdf/to-image` — poppler-utils, ADR-010)

## V0.4
- [x] FFmpeg (já disponível no ambiente, sem setup adicional)
- [x] Vídeo → áudio (API + UI, `POST /api/v1/media/extract-audio`)
- [x] Conversões (API + UI: áudio `POST /api/v1/audio/convert` mp3/wav/ogg; vídeo `POST /api/v1/media/convert-video` mp4/webm + qualidade)
- [x] Áudio → texto (API + UI, `POST /api/v1/audio/transcribe` — whisper.cpp local, ADR-012)
- [x] Revisão pré-produção (SKILL.md §41): timeout, limite de tamanho e limpeza de temporários já cobertos por operação; limitador de concorrência em processo adicionado (`HeavyJobLimiterInterceptor`, ADR-013)
- [x] Download de vídeo/áudio por link (ADR-070): media-api no Railway (rede privada), proxy no backend, ferramenta "Baixar vídeo por link" (PT/EN), política de privacidade e termos atualizados; qualquer site que funcionar, sem contornar bloqueios, SSRF bloqueado no socket (ADR-071)

## V0.5 — Infraestrutura (somente conforme necessidade)
- [x] Docker (docker-compose.yml + Dockerfiles — ADR-015; testado de ponta a ponta com o usuário)
- [x] Rate limiting básico (@nestjs/throttler, sem Redis — ADR-016)
- [ ] Rate limiting mais avançado (distribuído/Redis — só se houver múltiplas instâncias)
- [x] Redis (base para BullMQ — ADR-019)
- [x] BullMQ / workers: piloto em `POST /api/v1/audio/transcribe` (ADR-019), depois replicado aos outros 6 endpoints `@HeavyJob()` (`images/ocr`, `pdf/compress`, `pdf/to-image`, `media/extract-audio`, `media/convert-video`, `audio/convert` — ADR-020, a pedido do usuário). Fila + worker no mesmo processo; resultado em memória (texto) ou disco (arquivo). `HeavyJobLimiterInterceptor`/`@HeavyJob()` (ADR-013) removidos — todo endpoint pesado agora é assíncrono. Frontend migrado junto (`useJobStatusPolling`, hook compartilhado): os 6 formulários correspondentes enfileiram e fazem polling em vez de esperar resposta síncrona — verificado num navegador real (Playwright, instalação transiente) contra um backend/Redis/Postgres reais, incluindo os caminhos de erro.
- [x] Observabilidade básica: log de requisições HTTP (método/rota/status/duração — ADR-017)
- [ ] Armazenamento externo

## Segurança
- [x] Primeira revisão dedicada contra `docs/SECURITY.md` (2026-09-19) — 1 gap real encontrado e corrigido (SSRF-via-redirect no encurtador de links, ADR-018); demais seções (uploads, processamento, API, plataformas) já conformes. Ver `docs/SECURITY.md` para o detalhe por seção.

## V1.0 — pré-requisitos (SKILL.md §44) — ✅ concluído (2026-09-21)
Checklist auditado em 2026-09-19 (dry-run, sem publicar nada) e fechado por completo em 2026-09-21 — projeto em produção real no Railway (ADR-022), com todos os itens abaixo resolvidos:
- [x] UX: labels de acessibilidade (`<label>`/`htmlFor`) em todos os 12 formulários — antes só tinham `placeholder`, que some ao digitar e não é lido por leitor de tela.
- [x] UX: responsividade mobile — `box-sizing: border-box` global (faltava, causa clássica de estouro de container), `flex-wrap: wrap` em todos os formulários, `min-width: 0` em todo `input[type="file"]` (largura intrínseca não encolhível é a causa real mais comum). Testado com Playwright em 320px e 375px, sem rolagem horizontal.
- [x] Segurança: revisão dedicada feita (ver seção "Segurança" abaixo)
- [x] Testes: backend com 87% de cobertura (120 unitários + 60+ e2e). Frontend agora com 81% de cobertura, 47 testes (Vitest + React Testing Library) cobrindo os 12 formulários, a camada `services/api.ts` e os utils de download — antes zero.
- [x] Documentação: README, API.md, DATABASE.md, SECURITY.md, 19 ADRs — em dia
- [x] Deploy: em produção no Railway (ADR-022), passo a passo e troubleshooting real em `docs/DEPLOY.md`. Transcrição em produção usando a API paga da OpenAI (`TRANSCRIPTION_PROVIDER=openai` — ADR-021). Testado de ponta a ponta contra os domínios reais: health check, banco de dados (link shortener), e os 7 endpoints de fila (OCR, transcrição, conversão de áudio/vídeo, extração de áudio, compressão/conversão de PDF) — todos confirmados `completed` com resultado real. No caminho, um bug real de produção foi encontrado e corrigido: a conexão do BullMQ com o Redis nunca extraía usuário/senha da URL, então falhava silenciosamente contra o Redis autenticado do Railway (funcionava em dev só porque o Redis local não tem senha) — ver `backend/src/common/queue/redis-connection.ts`. Domínio próprio configurado: `www.mil1utilidades.com.br` (frontend) e `api.mil1utilidades.com.br` (backend), via Registro.br — detalhes e tropeços reais em `docs/DEPLOY.md`.
- [x] Monitoramento: log de requisições (ADR-017); rastreamento de erros via Sentry (ADR-023, só reporta erros 5xx inesperados) — verificado em produção (erro real disparado e confirmado no painel). Uptime via UptimeRobot monitorando `GET /api/v1/health` a cada 5 min, com alerta por e-mail configurado.
- [x] Tratamento de erros: `AllExceptionsFilter` + estado de erro consistente em cada formulário
- [x] Políticas/termos (ADR-024): `LICENSE` (MIT), `docs/PRIVACY.md` (LGPD, com base no funcionamento real do código) e `docs/TERMS.md` — servidos como HTML estático direto pelo site (`frontend/public/`), linkados no rodapé; não dependem da visibilidade do repositório GitHub.

## Depois
- [ ] Contas se justificadas
- [x] Web pública: domínio próprio configurado (`www.mil1utilidades.com.br`, ver V1.0 acima). Divulgação/alcance maior fica pra quando fizer sentido — nada automático aqui.
- [ ] Mobile
