# ADR-120 — Inglês no restante de Utilitários e CNPJ com letras

**Status:** aceito

## Decisão

- **11 telas em inglês**, no molde do ADR-119. Com elas, Utilitários fica completo. Faltam 50 telas: Dev Tools (19), Áudio e vídeo (12), PDF (11) e Matemática e Finanças (8).
- **O número por extenso continua saindo em português** no site em inglês: serve para cheques, contratos e recibos brasileiros. A tela explica isso.
- **CNPJ com letras.** Desde julho de 2026, a Receita pode emitir CNPJ com letras nos 12 primeiros caracteres. O cálculo é o mesmo módulo 11, com cada caractere valendo o código ASCII menos 48 (documentação da Receita e do Serpro; exemplo 12.ABC.345/01DE-35). Validador, recibo e consulta passam a aceitar. Antes, o validador dizia que faltavam dígitos.
- **Teclado:** os campos de CNPJ deixam de pedir o teclado só numérico no celular.

## Erros corrigidos junto

O gerador de números aleatórios usava `Number()`: "1,5" sorteava "NaN" e "1.000" virava 1. Agora usa `parseNumberInput` e recusa limite que não é número.

## Limite

O gerador de Pix ainda recusa chave CNPJ com letras: falta confirmar a regra no manual do Banco Central. Recusar é mais seguro que gerar um código que pode não funcionar.
