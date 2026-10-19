# ADR-076 — Texto explicativo por ferramenta (SEO): categoria Imagens

**Status:** aceito

## Contexto

O ADR-075 criou o texto explicativo por ferramenta (`seoContent.ts` + `ToolAbout`, também no HTML do prerender, com `FAQPage`) e o aplicou só na categoria PDF, para o usuário validar tom e formato. O usuário aprovou e escolheu Imagens (9 ferramentas) como a segunda rodada.

## Decisão

- Mesmo molde do ADR-075, sem mudança de componente, prerender ou CSS: só entradas novas em `seoContent.ts`.
- **A FAQ de privacidade muda conforme onde a ferramenta roda.** OCR e HEIC → JPEG/PNG enviam o arquivo para o servidor (fila BullMQ, limite de 10 MB em `image-upload.config.ts`) e usam a `PRIVACY_FAQ` existente, que fala da retenção de 10 min (`RESULT_TTL_MS` em `heavy-job-store.service.ts`). As outras 7 rodam inteiras no navegador via `<canvas>` e usam a nova `LOCAL_IMAGE_FAQ`: a imagem não sai do aparelho e não há limite fixo de tamanho. Remover fundo usa uma versão própria, sem a frase sobre limite de tamanho, que não foi medida para o modelo de IA.
- Nova `IMAGE_METADATA_FAQ` ("EXIF/GPS são removidos"), usada em girar e cortar. A exportação do `<canvas>` grava só pixels.
- Fatos conferidos no código antes de escrever: OCR em `por+eng`; HEIC sai em JPEG com qualidade 85% ou em PNG; edições em JPEG/WebP regravam com qualidade 92% e mantêm o formato de entrada (`safeOutputMimeType`); a paleta mostra 6 cores com tons agrupados em múltiplos de 16 e ignora pixels transparentes; a marca d'água é diagonal (−30°), centralizada e de estilo fixo; o corte exige área dentro da imagem; o modelo MODNet quantizado tem ~6,6 MB e foi treinado para retratos; a conversão tem qualidade de 10 a 100% (padrão 80%).
- `seoContent.spec.ts`: o teste "toda ferramenta tem conteúdo" passou a ser um `it.each` por categoria coberta (`pdf`, `imagens`), e cresce a cada rodada.

## Verificação

- `tsc -b`, `oxlint`: limpos. Suíte completa: 743/743.
- `npm run build`: "91 ferramentas (20 com texto explicativo)". JSON-LD `FAQPage` das 9 páginas parseado e conferido; páginas de outras categorias sem o card.
- Servido pelo `nginx.conf` real (container `nginx:1.27-alpine`) e verificado com Playwright: card nas 9 páginas, link relacionado navega no cliente, sem rolagem horizontal em 390px, texto presente com JavaScript desligado.
- Afirmações que dependem do navegador, testadas com arquivos reais: um JPEG com EXIF (modelo da câmera e GPS) girado na ferramenta saiu sem EXIF e sem GPS; um PNG transparente convertido para JPEG saiu com as áreas transparentes pretas (`(0,0,0)`), e a FAQ passou a dizer isso em vez de algo vago.

## Consequências

- 20 de 91 ferramentas com texto indexável. Faltam 7 categorias: Áudio e vídeo, Dev Tools, Matemática e Finanças, Produtividade, Utilitários, Investidor, Links.
- Mudar o limite de upload de imagens, os formatos aceitos ou o modelo de remoção de fundo exige revisar estas entradas.
