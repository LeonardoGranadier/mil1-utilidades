# ADR-078 — Limite de 25 MB na transcrição; juntar e velocidade aceitam vídeos diferentes e sem som

**Status:** aceito

## Contexto

Ao escrever o texto de SEO da categoria Áudio e vídeo (ADR-077), conferir os fatos no código revelou três bugs, que o usuário pediu para corrigir:

1. **Transcrição e legenda**: o upload aceitava até 50 MB (limite geral de áudio), mas em produção o áudio vai para a API `whisper-1` da OpenAI (ADR-021), que recusa arquivos acima de 25 MB. Um arquivo de 25 a 50 MB subia inteiro, entrava na fila e só então falhava com erro genérico.
2. **Juntar vídeos**: o filtro `concat` do FFmpeg exige a mesma resolução em todos os segmentos e uma faixa de áudio em cada um. Vídeos de tamanhos diferentes, ou um vídeo sem som, faziam a união falhar.
3. **Velocidade**: `[0:a]atempo` não existe num vídeo sem áudio, então o filtro falhava.

Os três foram reproduzidos com o FFmpeg usando os mesmos argumentos do backend.

## Decisão

1. **Limite próprio de 25 MB** (`MAX_TRANSCRIPTION_UPLOAD_BYTES`, `transcriptionMulterOptions`) em `audio/transcribe` e `audio/subtitle`. Vale também para o whisper.cpp de dev, para dev e produção aceitarem o mesmo. Os outros endpoints de áudio continuam com 50 MB. O formulário confere `file.size` antes de enviar e mostra a mensagem em PT na hora. O backend continua sendo a barreira, com o mesmo `413 "File too large"` do resto do site: traduzir essa mensagem do multer seria uma mudança global, fora do escopo.
2. **`probe-media.ts`** (novo, módulo de vídeo): o `ffprobe` lê resolução, fps, duração e quais faixas existem. A leitura é feita de um arquivo, não de stdin, porque MP4 com o índice no fim não é legível por pipe. O `ffprobe` já vem no pacote `ffmpeg` do Debian usado na imagem.
3. **Juntar (vídeo)**, em `buildVideoConcatGraph`, uma função pura e testada isoladamente:
   - todo segmento passa por `scale` (encaixado, `force_original_aspect_ratio=decrease`) + `pad` (faixas pretas) para a **resolução do primeiro vídeo**, arredondada para valores pares (exigência do libx264/yuv420p), com `setsar=1`, o **fps do primeiro** e `format=yuv420p`;
   - o áudio é normalizado para 48 kHz estéreo;
   - um vídeo sem áudio recebe `anullsrc` com a própria duração;
   - se nenhum vídeo tiver áudio, a saída sai sem faixa de áudio, em vez de silêncio inútil.
   O fps vai para dentro do filtro, então só é aceito no formato `N/M` numérico e entre 1 e 120 fps (senão usa 30). Nenhum valor vindo do usuário entra no filtro.
4. **Velocidade**: quando o vídeo não tem áudio, só `setpts` com `-an`. Áudio e vídeo com som seguem como antes.
5. FAQs de `seoContent.ts` (juntar, velocidade) atualizadas para o comportamento novo, e `docs/API.md` também.

## Alternativas descartadas

- **Resolução fixa (ex.: 1280×720) no juntar**: mudaria vídeos que já estavam no mesmo tamanho. Seguir o primeiro vídeo preserva o caso comum (todos do mesmo celular) e dá ao usuário controle pela ordem.
- **Comprimir o áudio antes de mandar à OpenAI** (aceitar até 50 MB): mais código e mais processamento por pedido para um caso raro. 25 MB de MP3 a 128 kbps dão cerca de 25 minutos.

## Verificação

- Testes novos com FFmpeg real e vídeos gerados na hora (`test/helpers/generate-media.ts`, sem binários novos no repositório):
  - `probe-media.spec.ts` (4 testes);
  - `merge-media.spec.ts`: resoluções e fps diferentes mais um vídeo vertical; vídeo sem áudio misturado a vídeos com som; todos sem áudio; e 3 testes da função pura (dimensões ímpares, fps de reserva, entradas ilegíveis);
  - `speed-media.spec.ts`: vídeo sem áudio;
  - e2e: 413 em transcrever e em legenda com um WAV válido de 26 MB, e `audio/convert` aceitando o mesmo arquivo (202);
  - frontend: os dois formulários recusam acima de 25 MB sem chamar a API.
- **Os 4 testes de mídia falham com o código antigo** (rodados contra `HEAD`) e passam com a correção.
- Suítes: backend 273 unitários e 92 e2e; frontend completo verde. `tsc` sem erros novos (os 8 de `supertest/types` já existiam).
- **Servidor real** (`node dist/main`, Redis e Postgres locais), arquivos reais via HTTP:
  - `media/merge` com 360p + 720p + vídeo sem som + vídeo vertical a 30 fps gerou um MP4 de 11,1 s, 640×360 e com áudio. Conferi um quadro do trecho 720p (reduzido sem distorção) e um do vertical (centralizado, com faixas pretas);
  - `media/speed` 2x num vídeo sem som deu 1,56 s, sem faixa de áudio, e com som continua normal;
  - `audio/transcribe` com 26 MB respondeu 413 na hora.

## Consequências

- Resolve as duas pendências registradas no ADR-077.
- Juntar vídeos de proporções diferentes agora funciona, com faixas pretas. A ordem dos arquivos define a resolução final.
- O limite de 25 MB fica ligado ao provedor de transcrição: se o modelo ou o provedor mudar (ADR-021), revisar `MAX_TRANSCRIPTION_UPLOAD_BYTES`, `MAX_TRANSCRIPTION_FILE_BYTES` (frontend) e as FAQs.
