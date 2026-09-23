# ADR-032 — 6 ferramentas novas de edição de imagem, 100% client-side

**Status:** aceito

## Contexto

Usuário pediu sugestões de ferramentas novas pras categorias "Imagens" e "Áudio e vídeo" (que tinham só 2 e 4 ferramentas, respectivamente). Apresentada uma lista organizada por esforço, escolhida via `AskUserQuestion`: pra Imagens, os 3 grupos "fáceis" (ajustes básicos, marca d'água/paleta, converter/comprimir) — deixando de fora "remover fundo de imagem" (exigiria um modelo de IA client-side de vários MB ou uma API paga, maior investimento).

## Decisão

6 ferramentas novas, todas via `<canvas>`, 100% no navegador (mesmo princípio do ADR-028) — nenhuma toca o backend:

- **Redimensionar imagem** (`redimensionar-imagem`): largura/altura com opção de manter proporção.
- **Girar/espelhar imagem** (`girar-espelhar-imagem`): rotação 90/180/270° + espelhar horizontal/vertical.
- **Cortar imagem** (`cortar-imagem`): retângulo de corte por coordenadas numéricas (x, y, largura, altura) — não um seletor visual arrastável (ver Motivo).
- **Marca d'água em imagem** (`marca-dagua-imagem`): texto diagonal semitransparente, mesmo visual da marca d'água de PDF (ADR-009, revisão), adaptado pra `<canvas>`.
- **Paleta de cores** (`paleta-de-cores`): extrai as 6 cores predominantes de uma amostra reduzida da imagem (100×100px, por performance), com percentual de cada uma.
- **Converter/comprimir imagem** (`converter-comprimir-imagem`): troca formato (JPEG/PNG/WebP) e ajusta qualidade (JPEG/WebP) numa ferramenta só — os dois eram grupos separados na proposta original, unidos aqui porque no dia a dia costumam ser a mesma decisão ("quero um arquivo menor nesse formato").

Categoria "Imagens" ganha `groups` (mesmo campo do ADR-025) — 8 ferramentas agora, em "Converter", "Editar" e "Extrair".

## Motivo

### Cortar imagem: campos numéricos em vez de arrastar uma seleção na tela

Um seletor visual de corte (arrastar retângulo sobre a imagem, redimensionar pelas bordas) é a UX mais comum em ferramentas assim, mas exige um componente interativo novo (drag/resize com handles, tratamento de toque em mobile) — bem mais esforço e superfície de bug do que o padrão "formulário com campos" que todas as outras 29 ferramentas do site já usam. Optado por 4 campos numéricos (x, y, largura, altura), pré-preenchidos com o tamanho da imagem inteira — funciona, é consistente com o resto do site, e não introduz um padrão de interação novo só pra esta ferramenta.

### Achado real testando: jsdom não decodifica imagem nenhuma

Ao escrever os testes automatizados, `<img>.onload` **nunca dispara** em jsdom pra uma imagem carregada via `blob:` nem `data:` URL — confirmado testando diretamente antes de escrever qualquer teste de verdade (limitação documentada do próprio jsdom, que não implementa decodificação de imagem). Isso significa que testar o processamento real de pixel (`resizeImage`, `cropImage`, `rotateFlipImage`, `watermarkImage`, `extractColorPalette`, `convertCompressImage`) automaticamente não é possível neste ambiente.

Resolvido separando cada ferramenta em duas camadas: a lógica de canvas vive numa função utilitária isolada (`utils/resizeImage.ts` etc.), e o **componente React mocka essa função inteira** nos testes automatizados (mesmo padrão já usado para `generateBarcodeDataUrl`/`generateQrCodeDataUrl` no ADR-028) — os testes cobrem o comportamento da UI (estado, validação, mensagens de erro), não o processamento de pixel em si. A verificação real do processamento (a imagem de saída está correta de verdade) foi feita contra um navegador de verdade (Playwright/Chromium, que decodifica imagem normalmente) com um arquivo real (`frontend/public/og-image.png`, do próprio projeto) — confirmado visualmente e via captura de tela pras 6 ferramentas antes de considerar prontas.

## Consequências

- **Bundle cresce pouco** (~4KB gzip pras 6 ferramentas juntas) — diferente do Gerador de Pessoas (ADR-031), nenhuma dependência externa nova, só `<canvas>` nativo do navegador.
- **`docs/API.md` não ganha entrada nova** — mesma nota do ADR-028/031, ferramentas sem endpoint de backend.
- Resta a categoria "Áudio e vídeo" da mesma rodada de sugestões — ADR separado.
