# ADR-087 — Código de barras e boleto no leitor de QR Code

**Status:** aceito

## Contexto

O Leitor de QR Code (ADR-084) não lia código de barras, e o FAQ dizia isso. O usuário pediu para incluir. No Brasil, o código de barras que mais gente precisa ler é o do **boleto**: transformá-lo em linha digitável para colar no app do banco é um uso concreto. EAN de produto e Code 128 vêm em seguida.

O jsQR (ADR-084) só lê QR. O `BarcodeDetector` nativo não existe no Firefox nem no Chrome para Windows e Linux.

## Decisão

- **zxing-wasm 3.1.5** (MIT; zxing-cpp compilado para WebAssembly), versão exata. A 3.1.6 tinha só 13 dias e ficou de fora. O pacote não tem scripts de instalação; as únicas dependências são de tipos. Só o leitor (`zxing-wasm/reader`).
- **O jsQR continua primeiro.** Na imagem, o jsQR tenta nos três tamanhos; só se ele não achar nada a zxing é baixada e procura todos os códigos lineares (`AllLinear`) e QR, nos dois maiores tamanhos e com `tryHarder`. Quem lê só QR não baixa o `.wasm`: conferido no navegador, 0 requisições.
- **O `.wasm` vem do nosso domínio.** O padrão da biblioteca é baixar o `.wasm` do jsDelivr. Ele é importado com `?url` (vira `assets/zxing_reader-<hash>.wasm`, 966 KB, 422 KB gzip) e entregue pelo `locateFile`. Conferido no navegador: o `.wasm` vem do próprio site e nenhuma requisição vai a CDN. O `.wasm` não entra no pré-cache do PWA; o JS da biblioteca entra (12,7 KB gzip), como o do jsQR.
- **Câmera:** o jsQR lê todo quadro (640px). A zxing carrega **em paralelo**, sem atrasar a abertura da câmera, e lê quadros de **1280px** (o código do boleto é longo e estreito), sem modo `tryHarder`, uma leitura por vez (`zxingBusy`). Resultado que chega depois de a pessoa parar a câmera é descartado pela mesma sessão por pedido do ADR-084.
- **Boleto** (`utils/boleto.ts`): ITF de 44 dígitos → linha digitável.
  - **bancário**: 47 dígitos, com o DV geral pelo módulo 11 e o DV de cada campo pelo módulo 10;
  - **arrecadação** (começa com 8): 48 dígitos, com módulo 10 ou 11 conforme o 3º dígito.
  - **Todos os DVs são conferidos.** Um código lido errado vira "código de barras ITF" comum, nunca uma linha digitável inválida.
  - Mostra valor (só quando é valor efetivo) e o código do banco. "Copiar linha digitável" copia só os números, que é o que os apps aceitam colar. Um aviso pede para conferir valor e beneficiário no app.
  - **O vencimento não é mostrado:** o fator de vencimento recomeçou em 22/02/2025 e não há boleto real aqui para validar a regra.
- **Código de barras nunca vira link**, nem com uma URL em Code 128. Só o QR segue a regra de link do ADR-084.
- Ferramenta renomeada para **"Leitor de QR e código de barras"**. O endereço `utilitarios/leitor-qr-code` foi mantido, para não perder favoritos, histórico e indexação. Atualizados: tradução, palavras-chave (ler código de barras, boleto, linha digitável), texto de SEO com FAQ do boleto e dos formatos, e o título da seção da câmera na política de privacidade.

## Verificação

- **Algoritmo do boleto contra exemplos publicados**, não gerados pelo próprio código:
  - bancário `00193373700000001000500940144816060680935031` ↔ `00190.50095 40144.816069 06809.350314 3 37370000000100`;
  - arrecadação com DVs 5-0-3-1.
  - Bateram dígito por dígito na primeira execução. Teste muda **cada um dos 44 dígitos**, um por vez, nos dois tipos, e todos são recusados.
- **Leitura real com pixels:** um ITF desenhado à mão pela especificação (independente do gerador da zxing) foi lido como o boleto e virou a linha digitável certa, nos modos imagem e câmera.
- Componente: boleto com valor e cópia só dos dígitos, EAN-13, Code 128 com URL sem link, ITF com DV errado como código comum. Os testes antigos do QR continuam passando.
- Suíte do frontend: 940 testes. `tsc`, `oxlint` e build limpos.
- **Navegador real, com o build de produção** (`vite preview`) e imagens geradas pela zxing e pelo ffmpeg:

  | Caso | Resultado |
  |---|---|
  | QR (só jsQR) | lido em 0,16 s, `.wasm` não baixado |
  | Boleto PNG | lido em 0,37 s |
  | "Foto" do boleto (2680×1718, girada 4°, com ruído, JPEG) | lida em 0,73 s |
  | EAN-13 | lido em 0,10 s |
  | Code 128 com URL | lido, 0 links |
  | Imagem sem código | mensagem nova |
  | Área de transferência | só os 47 dígitos |
  | Câmera falsa do Chromium | boleto em 1,4 s, EAN em 0,5 s; track `live` → `ended` depois de ler |
  | Celular (360px) | sem rolagem horizontal |

- **Não testado separadamente:** um resultado da zxing que chega depois de a pessoa clicar em parar. É a mesma checagem de sessão do ADR-084 (que tem teste), aplicada ao `then` da zxing; simular isso no jsdom exigiria quadros de vídeo reais.

## Correção depois do deploy: câmera com tela preta (bug do ADR-084)

O teste em produção pegou uma falha intermitente, e um teste meu tinha dado falso positivo antes disso. O `getByText('EAN-13')` achava o **texto do FAQ**, e não o resultado. Repetindo com a espera certa (pelo cartão de resultado), a câmera falhou em cerca de 1 vez em 4. Nessas vezes:

- o `<video>` ficava em 0x0, com `srcObject` vazio;
- a track da câmera continuava `live`, ou seja, **a câmera ficava ligada sem mostrar nada**.

**Causa**, já presente no ADR-084 (QR também): a câmera era conectada ao `<video>` num `requestAnimationFrame` logo depois do `setState`, e às vezes esse quadro rodava antes de o React desenhar o `<video>`. O código achava `videoRef` vazio e desistia.

**Correção**: a ligação e a leitura saíram do `requestAnimationFrame` para um `useEffect` que roda quando a fase "câmera" já está desenhada. O stream, o jsQR e a zxing ficam em refs. O efeito limpa o próprio intervalo.

**Verificação**:
- teste novo que força o `requestAnimationFrame` a rodar antes do desenho: **falhou** com o código antigo (`srcObject` `undefined`) e passa com o novo;
- navegador real com o build corrigido: 16 de 16 leituras pela câmera (8 EAN, 4 boleto, 4 QR);
- "parar" e "sair da ferramenta" seguem desligando a câmera (`ended`).

## Consequências

- Mais uma dependência com binário (`.wasm`). Atualizar é decisão explícita: trocar a versão exata e repetir as verificações deste ADR.
- O jsQR fica, porque é 9 vezes menor para o caso mais comum. Se um dia a zxing for a única, a troca fica em `decodeQrCode.ts`/`decodeBarcode.ts`.
- Possível passo futuro: vencimento do boleto, com testes contra boletos reais dos dois ciclos do fator.
