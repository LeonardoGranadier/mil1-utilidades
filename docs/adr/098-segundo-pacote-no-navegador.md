# ADR-098 — Segundo pacote de ferramentas no navegador

**Status:** aceito

## Contexto

O usuário aprovou uma lista de ferramentas novas, a entregar em pacotes. Este traz seis: recibo, assinar PDF, foto 3x4, remover dados ocultos da foto, figurinha para WhatsApp e dividir a conta.

## Decisão

Todas rodam **só no navegador** e são carregadas ao abrir (`lazy`), para não pesar na página inicial.

**Duas dependências novas:**

- **`pdf-lib` (MIT):** cria e altera PDF. Usada no recibo, na assinatura e na folha de fotos.
- **`pdfjs-dist` (Apache-2.0):** mostra a página do PDF, para a pessoa ver onde está assinando. Build `legacy`, por causa de celulares antigos.

A alternativa era fazer isso no backend. Descartada: contratos e recibos são documentos sensíveis, e assim eles nem saem do aparelho.

**Decisões por ferramenta:**

- **`imagens/remover-dados-ocultos`:** remove os blocos direto nos bytes de JPEG, PNG e WebP, sem recomprimir. Funciona por lista do que **fica** (cor e orientação), então um bloco desconhecido sai. O que vem depois do fim da imagem, como o vídeo das fotos com movimento, também sai.
- **`pdf/assinar`:** é a imagem da assinatura, não assinatura com certificado. A tela diz isso.
- **`utilitarios/recibo`:** o documento sai sempre em português. A fonte padrão do PDF não tem emoji; nesse caso a tela avisa.
- **`matematica-financas/dividir-conta`:** conta em centavos e arredonda cada parte para cima.
- **`imagens/figurinha-whatsapp`:** WebP 512 × 512 até 100 KB. O Safari não grava WebP; a tela avisa.

## Fora de escopo

- Figurinha com som: o WhatsApp está liberando o recurso aos poucos e não há formato público documentado.
- Assinar várias páginas de uma vez.
