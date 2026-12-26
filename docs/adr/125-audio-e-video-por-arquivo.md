# ADR-125 — Áudio e vídeo de arquivo para arquivo, e em inglês

**Status:** aceito

## Contexto

O `ffmpeg` recebia o arquivo pela entrada padrão. Um MP4 com o índice (`moov`) no fim, o comum em gravações de celular, não é legível assim: seis ferramentas falhavam e "Extrair áudio" entregava um MP3 vazio como sucesso. A saída também ia por pipe, o que obrigava a um MP4 fragmentado e a WAV/OGG sem a duração certa no cabeçalho.

## Decisão

- `withMediaFiles` grava a entrada em uma pasta temporária e apaga tudo no fim; `runFfmpeg` é o único executor das ferramentas de áudio e vídeo (a figurinha com som mantém o seu). Limite de tamanho com `-fs`, limite de tempo com encerramento do processo.
- MP4 sai com o índice no começo, em 8 bits e com largura e altura pares.
- `probeMediaFile` devolve largura e altura já com o giro do vídeo. Sem isso, juntar a partir de um vídeo gravado em pé dava um resultado deitado, com faixas pretas.
- `MediaInputError` marca as mensagens escritas para quem usa; qualquer outro erro vira a mensagem genérica da ferramenta.
- Tempos passam por `parseMediaTime` (segundos com vírgula ou ponto, ou relógio) antes de entrar na fila. O texto digitado não chega mais ao `ffmpeg`.
- O idioma da transcrição precisa ser um código de duas letras.
- As 12 telas seguem o padrão `TEXT` (ADR-073). Trocar de arquivo limpa o resultado anterior, e o nome do arquivo convertido usa o formato pedido, não o que estiver no campo.

## Consequências

- Cada operação usa disco temporário: até o tamanho da entrada mais o da saída.
- A detecção de áudio continua sem M4A nas telas só de áudio.
