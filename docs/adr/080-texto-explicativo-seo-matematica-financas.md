# ADR-080 — Texto explicativo por ferramenta (SEO): categoria Matemática e Finanças, e leitura de números no formato brasileiro

**Status:** aceito

## Contexto

Quinta rodada do texto explicativo (ADR-075 a 079): as 9 ferramentas de Matemática e Finanças. Ao conferir os fatos no código, apareceu um problema bem mais sério que o texto. Os 7 formulários com campos numéricos liam a entrada com `Number()`, e isso falha justamente com o formato que o público brasileiro digita. Confirmado no site em produção:

- "1.000" virava 1, sem nenhum aviso: juros compostos sobre R$ 1.000 a 1% por 12 meses davam "Total: R$ 1,13".
- "49,90" era recusado ("Preencha os dois campos com números válidos"). No financiamento, que não conferia `NaN`, "1,99" aparecia como "R$ NaN".
- Na média, "7,5 8,5 9" era lido como 7, 5, 8, 5 e 9 (média 6,8, também sem aviso).
- Na porcentagem, "5 é que % de 0" mostrava "5 é NaN% de 0".

## Decisão

- **Um parser só**: novo `parseNumberInput` em `utils/normalizeNumberInput.ts`, que reaproveita as regras do ADR-079 (vírgula decimal, ponto de milhar em grupos de 3) e devolve `NaN` para qualquer coisa que não seja um número simples. Isso inclui "1e3", "0x10" e "Infinity", que o `Number()` aceitava. Os 7 formulários (porcentagem, regra de três, desconto, margem, juros simples, juros compostos e financiamento) passam a usá-lo.
- **Zero à esquerda nunca é milhar**: "0.125" e "0.500" são decimais. Antes, `normalizeNumberInput` lia "0.125" como 125, o que numa taxa de juros daria 125%. A correção vale também para o número por extenso.
- **Média**: `parseNumberList` e `parseWeightedList` saem do componente para `utils/average.ts`, com regras explícitas.
  - Com ";" ou quebra de linha, esses são os separadores e a vírgula é decimal.
  - Separados por espaço, com vírgula entre dígitos dentro de um item, o espaço separa.
  - Nos demais casos fica como antes: vírgula e espaço separam, e o decimal é o ponto.
  - Na ponderada, ";" pode separar valor e peso ("7,5;2"). Linha que não seja exatamente um par é recusada, em vez de ignorar o excesso.
  - Rótulos e mensagens de erro explicam as regras.
- **Ambiguidade aceita**: sem vírgula, "1.250" é lido como mil duzentos e cinquenta, a leitura brasileira, mesmo num campo de taxa. A FAQ compartilhada nova (`DECIMAL_INPUT_FAQ`) orienta a usar vírgula para decimais. Para a calculadora de porcentagem, o resultado repete os números lidos, então dá para conferir.
- Porcentagem: "X é que % de Y" com Y = 0 mostra erro. Financiamento: campo inválido mostra erro em vez de "R$ NaN".
- **Rolagem horizontal no celular** (já existia em produção): o título "Financiamento/empréstimo" é uma palavra só para o navegador e passava da tela. `.tool-spotlight-title` ganhou `overflow-wrap: break-word`.
- Texto SEO: mesmo molde. Os exemplos numéricos das FAQs foram calculados com as próprias funções do projeto (R$ 1.000 a 1% em 12 meses: R$ 120 simples e R$ 1.126,83 compostos; R$ 20.000 em 24× a 1,5%: parcela de R$ 998,48; custo de R$ 60 com markup de 40% = R$ 84, margem de 28,6%). As FAQs dizem o que a ferramenta não faz: a calculadora resolve na ordem digitada (2 + 3 × 4 = 20), juros compostos sem aportes, financiamento só Price (sem SAC) e sem IOF ou seguros (CET).

## Verificação

- Testes novos para cada bug, que falham com o código antigo: Brazilian format no financiamento, juros compostos, desconto e porcentagem; `NaN` no financiamento e na porcentagem; listas da média; `parseNumberInput` e o zero à esquerda. Suíte completa: 800/800. `tsc -b` e `oxlint` limpos.
- `npm run build`: "91 ferramentas (59 com texto explicativo)".
- nginx real + Playwright: card e `FAQPage` nas 9 páginas, link relacionado navega, texto presente sem JavaScript. As mesmas entradas que falhavam em produção agora dão o resultado certo na interface ("10.000 / 1,99% / 12×" → R$ 945,02; "1.000" → R$ 1.126,83; "49,90" → R$ 44,91; média "7,5 8,5 9" → 8,3333). As 92 páginas do sitemap a 360 px de largura: nenhuma com rolagem horizontal.

## Consequências

- 59 de 91 ferramentas com texto. Faltam Dev Tools (19), Produtividade (8), Investidor (4) e Links (1).
- Formulário novo com campo numérico deve usar `parseNumberInput`, não `Number()`.
