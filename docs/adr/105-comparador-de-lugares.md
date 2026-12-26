# ADR-105 — Comparador de lugares

**Status:** aceito

## Contexto

Quarto pacote da categoria Geografia. As fontes já estavam em uso: Banco Mundial para países (ADR-103) e IBGE para estados e cidades (ADR-102).

## Decisão

- **Só compara lugares do mesmo tipo.** Entre tipos, mudam a fonte, o ano e a moeda do PIB (dólares para países, reais no Brasil).
- **Cada número traz o próprio ano.** A densidade é calculada com a população e a área mostradas.
- **Sem PIB por pessoa no Brasil.** O PIB municipal é de anos antes da população estimada, e dividir um pelo outro daria um número errado.
- **"Quantas vezes maior" só em quantidades**, não em percentuais nem em expectativa de vida.

## Consequência

Cada lado consulta e falha sozinho: se um lugar não carregar, o outro continua na tela.
