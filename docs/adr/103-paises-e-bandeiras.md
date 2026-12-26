# ADR-103 — Raio-x dos países e quiz de bandeiras

**Status:** aceito

## Contexto

Segundo pacote da categoria Geografia (ADR-102). O IBGE tem uma API de países, mas os indicadores dela vinham vazios para 14 dos 193, como Argentina, Austrália e Bélgica (visto em 2026-12-26).

## Decisão

- **Números do Banco Mundial**, direto do navegador: cobre os 193 países, é mais recente e libera CORS. O ano aparece ao lado de cada número, porque alguns países passam anos sem publicar.
- **Dados que quase não mudam ficam no site**, gerados do IBGE por `frontend/scripts/build-countries.mjs`: nome, capital, área, idiomas e moedas. O script corrige nomes, capitais e moedas que a fonte traz desatualizados (a Croácia ainda aparecia com a kuna).
- **Os nomes de idiomas e moedas ficam gravados nas duas línguas.** Pedir ao navegador falhava: o Chrome não conhece alguns idiomas e mostrava o código.
- **Bandeiras no site** (Flagcdn, domínio público): 216 KB no total, baixadas uma a uma e fora do cache antecipado do PWA.
- **Países-membros da ONU**, a lista do IBGE. A tela diz o critério.
- **`QuizGame` serve aos dois quizzes.** Pares de bandeiras quase idênticas nunca aparecem na mesma rodada.

## Consequência

Mudança de capital, moeda ou bandeira exige rodar o script. O Banco Mundial vê o IP de quem consulta um país, o que está na política de privacidade.
