# ADR-096 — Seis ferramentas novas, todas no navegador

**Status:** aceito

## Contexto

O catálogo tinha 96 ferramentas, mas faltavam algumas do dia a dia do brasileiro. O usuário escolheu seis: Pix, link para WhatsApp, contador de caracteres, JSON para TypeScript, sorteio de nomes e álcool ou gasolina.

## Decisão

Todas rodam **só no navegador**: sem backend, sem custo novo de servidor e sem dependência nova. Cada uma tem a lógica pura em `utils/`, formulário bilíngue, palavras-chave, tradução e texto de SEO.

- **`utilitarios/gerador-pix`**: Pix estático no padrão EMV do Banco Central, com CRC16-CCITT.
  - O tipo da chave é escolhido pela pessoa, porque CPF e celular têm 11 dígitos.
  - Valor com mais de duas casas é recusado, não arredondado.
  - Mudar qualquer campo apaga o código anterior, para ninguém copiar um Pix que não corresponde à tela.
  - A ferramenta não consulta banco: a tela e a FAQ pedem para testar e conferir o nome antes de divulgar.
- **`links/link-whatsapp`**: `https://wa.me/`. Sem `+`, o número é brasileiro. Aceita fixo, por causa do WhatsApp Business.
- **`utilitarios/contador-caracteres`**: conta com `Intl.Segmenter`, então um emoji vale 1.
- **`dev-tools/json-typescript`**: portado do projeto `json-para-typescript`, do mesmo autor. A posição do erro é calculada aqui, porque o Chrome a omite em textos curtos e o Safari nunca a informa.
- **`utilitarios/sorteio-nomes`**: `crypto.getRandomValues` com descarte da sobra da faixa (sem viés) e Fisher-Yates parcial.
- **`matematica-financas/alcool-gasolina`**: regra dos 70% ou o consumo real do carro. "5.899" é lido como preço de bomba, não como milhar.

## Fora de escopo

- CNPJ alfanumérico como chave Pix: o validador do site (`cpfCnpj.ts`) ainda só aceita números.
- Pix dinâmico, com vencimento ou confirmação de pagamento: exige integração com um banco.

## Consequência

A categoria Links passa a ter duas ferramentas e, por isso, ganha menu suspenso no cabeçalho.
