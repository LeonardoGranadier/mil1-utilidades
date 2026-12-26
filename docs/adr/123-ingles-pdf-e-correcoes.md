# ADR-123 — Inglês no restante de PDF e correções nas ferramentas

**Status:** aceito

## Decisão

- **11 telas em inglês**, no molde do ADR-119. A categoria PDF fica completa. Faltam 31 telas: Dev Tools (19) e Áudio e vídeo (12).
- **Mensagens do servidor com partes variáveis** ("Página 9 não existe neste PDF…") são traduzidas por padrões em `serverMessages.ts`. As falhas de trabalhos em fila passam pela mesma tradução.
- Escolher outro arquivo limpa o resultado anterior, para ninguém baixar o arquivo errado.

## Erros corrigidos junto

- **Imagem → PDF** ignorava o giro anotado pelo celular (EXIF): foto em pé saía deitada. Um leitor pequeno (`jpeg-orientation.ts`) resolve sem dependência nova. As versões espelhadas (2, 4, 5 e 7), raras, ficam como estão.
- **Marca d'água**: texto comprido era cortado e agora diminui até caber. Emoji e outros alfabetos viravam "?" e agora são recusados com explicação, porque a fonte padrão do PDF só tem letras latinas.
- **Marca d'água e numeração** usam a área visível e o giro da página. Antes, em páginas giradas o número ia para a lateral, e em páginas recortadas podia sumir.
- **Comprimir PDF** avisa quando a nova versão não ficou menor, em vez de mostrar "-5% menor" e oferecer um arquivo maior.
- **PDF → Imagem** usava, no nome do arquivo, o número do campo mesmo que ele mudasse depois da conversão.

## Limite

Os PDFs dentro do .zip de Separar PDF continuam com nome em português (`parte-1.pdf`).
