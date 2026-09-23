# Decisões arquiteturais

- ADR-001 — Web antes do mobile.
- ADR-002 — NestJS + TypeScript.
- ADR-003 — PostgreSQL.
- ADR-004 — Arquivos temporários.
- ADR-005 — API compartilhada web/mobile.
- ADR-006 — Processamento assíncrono somente quando necessário.
- ADR-007 — Prisma como ORM.
- ADR-008 — Tesseract (binário nativo) para OCR.
- ADR-009 — @cantoo/pdf-lib para operações de PDF.
- ADR-010 — poppler-utils (pdftoppm) para PDF → imagem.
- ADR-011 — Ghostscript para comprimir PDF.
- ADR-012 — whisper.cpp (local) para transcrição; API paga reservada para produção.
- ADR-013 — Limitador de concorrência em processo para operações pesadas (sem fila). **Superseded por ADR-020.**
- ADR-014 — jszip para separar PDF em múltiplos arquivos.
- ADR-015 — Docker Compose como alternativa ao setup manual (testado de ponta a ponta com o usuário).
- ADR-016 — Rate limiting básico (@nestjs/throttler, sem Redis).
- ADR-017 — Log de requisições HTTP (observabilidade básica).
- ADR-018 — Bloquear alvos internos/privados no encurtador de links (SSRF-via-redirect).
- ADR-019 — Redis + BullMQ: piloto de fila real na transcrição de áudio.
- ADR-020 — Redis + BullMQ: generalizar a fila para os outros 6 endpoints (supersede ADR-013).
- ADR-021 — API paga da OpenAI para transcrição em produção (concretiza ADR-012).
- ADR-022 — Railway como plataforma de hospedagem (V1.0).
- ADR-023 — Sentry para rastreamento de erros.
- ADR-024 — Licença MIT, política de privacidade e termos de uso.
- ADR-025 — Navegação por ferramenta em destaque (abas de categoria + ferramenta, inspirada no Evernote).
- ADR-026 — CI no GitHub Actions (lint + testes unitários + build; e2e continua manual).
- ADR-027 — heic-convert (WASM, sem binário de sistema) para converter HEIC → JPEG/PNG.
- ADR-028 — Categoria "Utilitários": primeiras 5 ferramentas rodam 100% no navegador, sem backend.
- ADR-029 — BrasilAPI (proxied pelo backend) para CEP, CNPJ, feriados nacionais e tabela FIPE.
- ADR-030 — Frankfurter (câmbio) e ipwho.is (IP) para Conversor de Moedas e Localizador de IP.
- ADR-031 — Gerador de Pessoas (@faker-js/faker); primeira ferramenta do site com carregamento sob demanda.
- ADR-032 — 6 ferramentas novas de edição de imagem (redimensionar, girar/espelhar, cortar, marca d'água, paleta de cores, converter/comprimir), 100% client-side.
- ADR-033 — 8 ferramentas novas de edição de áudio e vídeo (cortar, juntar, remover áudio, velocidade, vídeo→GIF, extrair frame, gerar legenda, normalizar volume), via FFmpeg/backend.
- ADR-034 — Categoria "Dev Tools", 10 ferramentas (JSON, JSON↔CSV, Base64, URL encode, JWT decoder, UUID, hash, regex, timestamp, cores), 100% client-side, zero dependência nova.
- ADR-035 — Categoria "Matemática e Finanças", 8 ferramentas (porcentagem, regra de três, média, desconto, margem/markup, juros simples/compostos, financiamento), 100% client-side, zero dependência nova.
- ADR-036 — Categoria "Produtividade", 7 ferramentas (Pomodoro, cronômetro, contagem regressiva, diferença entre datas, calculadora de idade, dias úteis, conversor de unidades), 100% client-side, zero dependência nova.

Novas decisões duradouras devem receber ADR.
