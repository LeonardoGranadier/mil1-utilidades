# ADR-121 — Inglês no restante de Matemática e Finanças e correções na calculadora científica

**Status:** aceito

## Decisão

- **8 telas em inglês**, no molde do ADR-119: porcentagem, regra de três, média, calculadora científica, desconto, margem e markup, juros simples e financiamento. Matemática e Finanças fica completa. Faltam 42 telas: Dev Tools (19), Áudio e vídeo (12) e PDF (11).
- **Os valores continuam em reais** no site em inglês, com separadores do inglês ("R$945.02").

## Erros corrigidos junto

- **Conta pendente perdida.** Depois de uma função (√, sin, π…), apertar outro operador descartava a conta anterior: "1 + √9 + 1" dava 4. O estado ganhou `operandReady`, que diz que o visor já é o segundo número.
- **Restos de ponto flutuante.** sin 180° e cos 90° mostravam 1e-16; agora mostram 0. tan 90° mostrava um número gigante; agora mostra "Erro", porque não existe.
- **"-Erro"** com a tecla ± não acontece mais.
- **Desconto** recusa preço original zero, desconto fora de 0% a 100% e preço final maior que o original (mostrava economia negativa).
- **Margem e markup** recusam custo ou preço zero (mostravam 0%, que é errado).

## Mantido

A calculadora segue fazendo as contas na ordem em que são digitadas e usando ponto decimal no visor, como a página já explica.
