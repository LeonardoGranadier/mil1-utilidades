# ADR-115 — Histórico de câmbio, consulta nutricional e depósitos nos juros

**Status:** aceito

## Decisão

- **Câmbio pela Frankfurter** (taxas do Banco Central Europeu), direto do navegador. O Banco Central do Brasil tem o dólar, mas não todas as moedas em uma chamada só.
- **Gráfico próprio em SVG**, sem biblioteca: é uma linha só. Funciona com toque, mouse e teclado, e há uma tabela com os mesmos dados.
- **O eixo vertical não começa em zero**, porque a pergunta é sobre a variação. Os valores ficam escritos no eixo.
- **Nutrição pelo Open Food Facts**, com crédito e licença (ODbL) na tela. O dígito verificador do código é conferido antes, para não gastar consulta com erro de digitação.
- **A foto do código é lida no aparelho**, com o leitor do ADR-087. Só o número é enviado.
- **Alergênicos com aviso**: a ausência na lista não quer dizer que o produto não tem.
- **Depósitos no fim de cada período** nos juros compostos, a convenção mais comum. O campo é opcional, e sem ele a conta não muda.

## Consequência

O Open Food Facts limita a 15 produtos por minuto por pessoa, o que basta para uso normal.
