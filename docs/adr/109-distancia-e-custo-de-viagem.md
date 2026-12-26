# ADR-109 — Distância e custo de viagem

**Status:** aceito

## Contexto

As APIs gratuitas de rota não servem para depender delas: o servidor de demonstração do OSRM não tem garantia e pode ser cortado, e o OpenRouteService exige chave.

## Decisão

- **Tudo no navegador.** A linha reta sai das coordenadas do ADR-106, pela fórmula de Haversine que "perto de mim" já usava.
- **Km de estrada estimados em 1,2 vez a linha reta, e sempre editáveis.** O número é a mediana de 15 rotas medidas no OSRM em 2026-12-26, que variaram de 1,08 (Uberlândia a Ribeirão Preto) a 1,64 (Belém a São Luís). A tela diz que é estimativa.
- **Velocidade média inicial de 70 km/h**, perto da mediana das mesmas rotas, também editável.
- **Funciona sem escolher cidades**, para quem já sabe os km.
- **Sem preço de combustível sugerido**: ele muda toda semana e em cada posto.

## Consequência

A ferramenta não sabe se existe estrada entre as cidades (ilhas, partes da Amazônia). O texto explica isso.
