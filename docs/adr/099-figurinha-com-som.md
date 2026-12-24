# ADR-099 — Figurinha com som como vídeo curto

**Status:** aceito

## Contexto

O usuário pediu figurinha do WhatsApp com som. Em dezembro de 2026 o WhatsApp libera o recurso aos poucos, com a criação no beta do Android. Não há formato público do arquivo final.

## Decisão

- **O site entrega um MP4 quadrado de até 10 segundos**, feito de uma imagem e um trecho de áudio. A pessoa usa esse vídeo no "Criar figurinha" do próprio WhatsApp. A tela e a FAQ dizem que só funciona para quem já recebeu a novidade.
- **Feito no backend, com FFmpeg.** Gravar no navegador (`MediaRecorder`) gera WebM em vários aparelhos, que a galeria do celular nem sempre abre.
- **A imagem é enquadrada no navegador** antes do envio: ele já aplica a orientação da foto, e o envio fica pequeno.
- **Proteções:** assinatura dos dois arquivos conferida, formato da imagem escolhido por nós (não adivinhado pelo FFmpeg), limite de 50 megapixels, 10 segundos e 60 segundos de processamento. Pasta temporária apagada sempre.

## Consequência

Se o WhatsApp publicar o formato, dá para gerar a figurinha pronta. O limite de 10 segundos é escolha nossa, não uma regra confirmada do WhatsApp.
