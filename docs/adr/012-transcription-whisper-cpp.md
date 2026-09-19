# ADR-012 — whisper.cpp (local) para transcrição, API paga reservada para produção

**Status:** aceito

## Contexto

`POST /api/v1/audio/transcribe` (V0.4, último item) precisa de um motor de transcrição (áudio → texto). SKILL.md §5/§70 exige uma abstração (`TranscriptionService`, mesmo padrão do `OcrService` — ADR-008) e avaliar português, duração, tamanho, custo, privacidade e tempo antes de escolher.

O usuário definiu a diretriz de produto: **ambiente de desenvolvimento usa solução local; produção migra para API paga** quando o projeto for publicado.

## Decisão

**Agora (dev):** `whisper.cpp` (binário `whisper-cli`, pacote `whisper.cpp` já disponível via apt) + modelo `ggml-base.bin` (multilíngue, ~148MB, baixado manualmente de `https://huggingface.co/ggerganov/whisper.cpp` — não vem no pacote por licenciamento/tamanho).

**Futuro (produção):** trocar para uma API paga (ex.: OpenAI Whisper API) quando o projeto for publicado — a abstração `TranscriptionService` existe justamente para essa troca não exigir mudar controller nem regra de negócio.

## Motivo

- Whisper é o estado da arte em qualidade de transcrição open-source, com bom suporte a português.
- `whisper.cpp`: porta em C/C++, sem precisar de Python/PyTorch (diferente do pacote Python `openai-whisper`) — mais leve, mesmo padrão dos outros binários do projeto (Tesseract, FFmpeg, Ghostscript, poppler).
- Sem custo por uso, sem enviar áudio de usuários para fora, enquanto o projeto está em desenvolvimento — alinhado com a decisão explícita do usuário de só pagar por API quando for produção de verdade.
- Testado antes de implementar (mesmo processo dos ADRs 010/011): transcrição real de um áudio de 53s levou ~12s (≈4.5x mais rápido que tempo real nesta máquina).

## Consequências

- Precisa baixar o modelo manualmente (`.bin`, ~148MB) — **não é instalado por `apt`/`npm install`**, documentado no README com o comando de download. Fica em `backend/models/`, fora do Git (`.gitignore`), caminho configurável via `WHISPER_MODEL_PATH`.
- **`whisper-cli` sai com código 0 mesmo falhando ao ler um áudio corrompido** (mesma classe de bug do Ghostscript — ADR-011) — a única forma confiável de detectar essa falha é checar se a transcrição saiu vazia, não só o código de saída.
- **`whisper-cli -f -` (stdin) não funciona corretamente** — produz stdout vazio mesmo com entrada válida (confirmado testando, aviso interno sobre `--output-file -` conflitando). Diferente do Tesseract/Ghostscript/FFmpeg, a entrada precisa ser um arquivo real: nome aleatório (`randomUUID()`) em `os.tmpdir()`, sempre apagado depois — mesmo padrão do `pdftoppm` (ADR-010), mas para entrada em vez de saída.
- Qualidade em português não foi verificada com áudio real nesta sessão (sem ferramenta de texto-para-voz disponível para gerar uma amostra) — validada só pela reputação/documentação pública do Whisper. Vale testar com áudio real de usuário assim que possível.
- **Whisper "alucina" texto em áudio sem fala** (silêncio digital, tom puro) em vez de retornar vazio — testado com um tom senoidal puro (`test/fixtures/sample-audio.wav`) e com silêncio digital gerado via `ffmpeg anullsrc`: ambos produziram frases fantasiosas ("(crickets chirping)", "you") em vez de saída vazia. Isso significa que a checagem de saída vazia só pega o caso de arquivo corrompido/ilegível (onde `whisper-cli` de fato não processa nada) — **não** serve como filtro de "áudio sem conteúdo útil". Aceitável para este ADR porque o objetivo era só fechar o buraco de segurança do código de saída sempre-0; filtrar alucinação em áudio silencioso é um problema de qualidade separado, não tratado aqui.
- Quando a migração para API paga acontecer, registrar um novo ADR substituindo este (SKILL.md §87 — não apagar a decisão antiga silenciosamente).
