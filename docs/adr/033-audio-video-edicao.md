# ADR-033 — 8 ferramentas novas de edição de áudio e vídeo

**Status:** aceito

## Contexto

Última categoria da rodada de sugestões do ADR-032 ("Imagens" e "Áudio e vídeo", que tinham só 2 e 4 ferramentas). Ao contrário de "Imagens" (client-side via `<canvas>`), edição de áudio/vídeo real depende do FFmpeg (binário de sistema, já usado desde o V0.4) — todas as 8 ferramentas passam pelo backend, mesmo padrão assíncrono via fila (BullMQ, ADR-020) das demais operações pesadas.

## Decisão

8 ferramentas novas na categoria "Áudio e vídeo" (`POST /api/v1/media/*` para as que envolvem vídeo, `POST /api/v1/audio/*` para as só de áudio):

- **Cortar** (`media/trim`, `cortar-media`): aceita áudio OU vídeo no mesmo endpoint — tipo detectado pelo conteúdo real do arquivo, não formulário separado por tipo.
- **Juntar** (`media/merge`, `juntar-media`): 2+ arquivos, todos do mesmo tipo (misturar áudio com vídeo é rejeitado com `400` antes de enfileirar, mesmo padrão de "Juntar PDFs").
- **Remover áudio** (`media/mute`, `remover-audio`): `ffmpeg -an`.
- **Ajustar velocidade** (`media/speed`, `velocidade-media`): aceita áudio OU vídeo, fator 0.5–2.0 (filtro `atempo`, que só aceita esse intervalo numa única instância).
- **Vídeo → GIF** (`media/to-gif`, `video-para-gif`): 10fps, largura máxima 480px (arquivo inviável sem esses limites).
- **Extrair frame** (`media/extract-frame`, `extrair-frame`): imagem PNG num timestamp escolhido.
- **Gerar legenda .srt** (`audio/subtitle`, `gerar-legenda`): mesma transcrição já existente (ADR-012/019), só muda o formato do resultado.
- **Normalizar volume** (`audio/normalize`, `normalizar-audio`): filtro `loudnorm` (padrão EBU R128).

Categoria "Áudio e vídeo" ganha `groups` (mesmo campo do ADR-025) — 12 ferramentas agora, em "Converter", "Editar", "Texto" e "Áudio".

## Motivo

### Endpoint único para "cortar" e "velocidade" aceitando áudio ou vídeo

Diferente das outras 6 ferramentas (cada uma só faz sentido para um tipo), cortar um trecho e mudar a velocidade fazem sentido igual para os dois — duplicar em `trim-audio`/`trim-video` só multiplicaria formulário e endpoint sem ganho real. Resolvido com `detectMediaType()` (`common/validators/detect-media-type.ts`), que combina os detectores de áudio/vídeo por magic bytes já existentes (`detect-audio-type.ts`/`detect-video-type.ts`) e devolve o tipo real do arquivo — o service decide os argumentos do `ffmpeg` (codec de saída, `-map` de vídeo+áudio ou só áudio) a partir disso, não de um campo escolhido pelo usuário. `MediaSignatureValidator` (novo `FileValidator`) valida isso na borda do controller, mesmo princípio do SKILL.md §68 (nunca confiar em extensão/mimetype declarado).

### `HeavyMultiFileJobQueue`: fila nova em vez de generalizar a existente

"Juntar" é a única das 8 ferramentas (e a única do projeto até agora) que recebe **vários** arquivos de entrada para o mesmo job — o `HeavyFileJobQueue` (ADR-020) assume 1 arquivo (`inputPath` singular), usado por 8 filas já testadas. Em vez de generalizar essa classe para aceitar N arquivos (arriscando o comportamento das 8 filas existentes por causa de 1 caso novo), criada uma classe irmã, `HeavyMultiFileJobQueue<TExtra>`, com a mesma forma (escreve cada buffer em disco antes de enfileirar, roda `processFn`, limpa os temporários) mas para `Buffer[]`. `MergeMediaQueueService` é a única consumidora hoje.

O filtro `concat` do FFmpeg exige arquivos de verdade no disco (múltiplos `-i`) — diferente de `trimMedia`/`speedMedia`/`muteVideo`/`normalizeAudio`/`videoToGif`, que processam tudo via stdin/stdout sem tocar disco, `mergeMedia` escreve os arquivos de entrada ele mesmo (além da escrita que a própria fila já faz por resiliência) e limpa no `finally`.

### Legenda (.srt) como extensão direta da transcrição, não ferramenta nova do zero

`TranscriptionService` (abstração já existente do ADR-012/021) ganha um segundo método abstrato, `transcribeToSrt()`, ao lado do `transcribe()` original — cada implementação decide como conseguir o formato com timestamps a partir da própria fonte: `whisper-cli` tem uma flag pronta (`-osrt`, que escreve um `.srt` em disco em vez de devolver por stdout — diferente do texto plano, que vem por stdout), e a API da OpenAI aceita pedir esse formato direto na requisição (`response_format: 'srt'`). `SubtitleQueueService` reaproveita a mesma `TranscriptionJobStore` da transcrição (resultado é texto, não binário — não precisa do `HeavyFileJobQueue`), só numa fila BullMQ separada (`audio-subtitle`) para não competir pela mesma concorrência (limitada a 1, já que o `whisper-cli` satura sozinho todas as threads — ADR-019) da transcrição normal.

## Verificação

Testado de ponta a ponta contra um backend real (Redis + Postgres + FFmpeg + whisper-cli reais, não mocks), um endpoint de cada vez, com arquivos de fixture reais (`test/fixtures/sample-video.mp4`, `sample-audio.wav`, `speech-sample.wav`): `extract-frame` devolveu um PNG 320×240 de verdade; `to-gif` um GIF 480×360; `mute` um MP4 sem nenhum stream de áudio (confirmado via `ffprobe`, não só pelo `200`); `speed` (1.5×) e `trim` (corte de ~1.1s) devolveram MP3/MP4 válidos; `merge` juntou 2 áudios num MP3 só; `normalize` devolveu um MP3 válido; `subtitle` devolveu um `.srt` com timestamp real a partir do áudio de fala já usado pelos testes de transcrição. Suíte automatizada: 34 arquivos/201 testes no backend, 56 arquivos/188 no frontend, todos passando.

## Consequências

- `docs/API.md` ganha 8 entradas novas (endpoints de fila, mesmo formato das demais: `POST` para enfileirar, `GET .../:jobId` para status, `GET .../:jobId/result` para o arquivo, exceto `subtitle`, que segue o padrão de `transcribe` — resultado embutido na resposta de status, sem endpoint `/result` separado).
- Fecha as duas categorias da rodada de sugestões iniciada no ADR-032 — "Imagens" (8 ferramentas, client-side) e "Áudio e vídeo" (12 ferramentas, 8 delas via backend/FFmpeg).
