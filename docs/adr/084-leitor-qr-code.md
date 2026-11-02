# ADR-084 — Leitor de QR Code (imagem, colar e câmera), lido inteiro no navegador

**Status:** aceito

## Contexto

A busca nova (ADR-081) mostrou que o site não tinha leitor de QR Code, só o gerador. A avaliação externa também citava a ferramenta, e o usuário pediu que fosse feita. No celular, a câmera do sistema já lê QR Code. O ganho maior está no computador, com o QR que chegou por WhatsApp Web ou e-mail ou que está num print. Mesmo assim, "leitor" faz as pessoas esperarem a câmera.

## Decisão

- **Ferramenta `utilitarios/leitor-qr-code`** ("Leitor de QR Code", 📷), no grupo Geradores, logo depois do gerador. Três entradas:
  - enviar ou arrastar uma imagem (`FileDropZone`, `accept="image/*"`);
  - colar um print com Ctrl+V em qualquer lugar da página. Só reage quando o que foi colado é imagem, então colar texto em outro campo, como a busca, continua normal;
  - câmera (`getUserMedia`, câmera traseira no celular), com leitura a cada 160 ms.
- **Tudo no navegador**, sem backend. A biblioteca é a **jsQR 1.4.0** (Apache-2.0, sem dependências, com tipos TypeScript próprios), carregada **sob demanda** com `import()`. Ela fica num arquivo separado (`jsQR-*.js`, 47,5 KB gzip) que só baixa quando alguém usa o leitor. A alternativa nativa, `BarcodeDetector`, não existe no Firefox nem no Safari de desktop, nem no Chrome para Windows e Linux.
- **Leitura de imagem em vários tamanhos** (maior lado com 2000, 1000 e 600 px, nessa ordem): print pequeno precisa do tamanho original, e foto grande de celular às vezes só é achada reduzida. Em imagem tenta também com as **cores invertidas** (QR claro sobre fundo escuro). Na câmera, não, porque roda várias vezes por segundo.
- **Conteúdo classificado** (`classifyQrContent` em `utils/decodeQrCode.ts`):
  - **link**: só `http:`/`https:` sem espaços vira link clicável. O nome do site aparece em destaque e o endereço completo logo abaixo, com aviso de golpe ("quishing"). Abre em nova aba com `rel="noopener noreferrer nofollow"`. **Nunca abre sozinho.** O nome do site vem do parser de URL, que converte domínio internacional para punycode (`xn--…`) e assim expõe domínios disfarçados com letras parecidas (ex.: "а" cirílico);
  - **Wi-Fi** (`WIFI:S:…;T:…;P:…;;`, com os escapes `\;` `\,` `\:` `\\` da especificação): rede, segurança e senha separadas, com botão para copiar a senha;
  - **texto** (inclui Pix copia e cola, e-mail, telefone): texto completo com botão de copiar. `javascript:`, `data:`, `file:` e afins ficam aqui, como texto puro.
- **Câmera desligada de fato** (tracks `stop()`): ao ler, ao clicar em parar e ao sair da ferramenta (desmontagem do componente). **Sessão por pedido de câmera**: se a pessoa envia uma imagem ou para antes de o navegador responder ao pedido de permissão, o stream que chega atrasado é desligado e descartado. Sem isso, a câmera ligava por cima do resultado da imagem. O bug apareceu no teste com navegador real e foi corrigido antes do commit.
- Formulário bilíngue desde o início (dicionário co-locado, padrão ADR-068/069). Nome e subtítulo em `toolTranslations.ts`, palavras-chave em `toolKeywords.ts` e texto de SEO em `seoContent.ts`. A FAQ diz o que a ferramenta não faz: código de barras e vários QR de uma vez.
- **Política de privacidade** (`public/privacy.html`) ganhou a seção "Câmera (Leitor de QR Code)". É a primeira ferramenta do site que usa a câmera.

## Verificação

- `decodeQrCode.spec.ts`: lê QR Codes **gerados pela mesma biblioteca do nosso gerador** (`qrcode`), desenhados pixel a pixel, inclusive com acentos e emoji e invertido (este só com a inversão ligada); devolve `null` sem QR. Classificação: `javascript:`, `data:`, `file:` e `ftp:` nunca viram link; domínio parecido com letra cirílica sai em punycode; Wi-Fi com escapes, campos fora de ordem, rede aberta e sem nome; Pix fica como texto.
- `QrCodeReaderForm.spec.tsx`: link com `target`/`rel` seguros, `javascript:` sem link, Wi-Fi copiando a senha, imagem sem QR, colar imagem, colar texto ignorado, navegador sem API de câmera, permissão negada, câmera desligada ao sair e ao parar, e a corrida da permissão atrasada. Confirmado que este último teste **falha** com a proteção desligada.
- Suíte do frontend completa, `tsc -b`, `oxlint` e `npm run build` limpos. O build mostra "92 ferramentas (60 com texto explicativo)", o sitemap tem 93 URLs, e a página pré-renderizada tem título, descrição e `FAQPage`.
- Navegador real (Vite local, Playwright/Chromium) com **arquivos PNG/JPEG reais**:
  - link → 1 link clicável com o site em destaque;
  - Wi-Fi → rede, WPA e senha;
  - `javascript:alert(document.cookie)` → texto, 0 links;
  - QR invertido → lido;
  - **foto de 4000×3000 com ruído e um QR pequeno no meio → lido em ~0,7 s**;
  - imagem sem QR → mensagem de orientação;
  - colar print → lido;
  - jsQR não baixa antes do uso e baixa ao primeiro uso;
  - 360 px sem rolagem horizontal.
- **Câmera real do Chromium** (dispositivo falso alimentado por vídeo `.y4m` de um QR gerado com ffmpeg): vídeo em ~0,8 s e leitura em ~1,1 s. Track `live` vira `ended` ao ler, ao clicar em parar e ao sair da ferramenta pela navegação do site. Corrida reproduzida com permissão atrasada em 2 s: o resultado da imagem fica na tela e o stream atrasado termina `ended`.

## Consequências

- Primeira ferramenta com câmera. Outra que use câmera ou microfone deve repetir: sessão por pedido, stop dos tracks na desmontagem e seção na política de privacidade.
- A ligação da câmera ao `<video>` por `requestAnimationFrame` tinha uma corrida: às vezes a câmera ficava ligada com a tela preta. Corrigida no ADR-087 (passou para um `useEffect`).
- O leitor lê um código por vez. Código de barras e boleto vieram no **ADR-087** (zxing-wasm, baixada só quando o jsQR não acha QR).
- A jsQR não recebe atualização desde 2020. O risco é baixo: só decodifica pixels locais, sem rede e sem `eval`. Se aparecer vulnerabilidade, a troca fica isolada em `utils/decodeQrCode.ts`.
