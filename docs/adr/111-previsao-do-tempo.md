# ADR-111 — Previsão do tempo

**Status:** aceito

## Contexto

O plano gratuito do Open-Meteo só vale para uso não comercial. Em 2026-12-26 o dono do projeto decidiu que o site não terá anúncio nem assinatura, o que liberou o uso.

## Decisão

- **Open-Meteo, sem chave, direto do navegador.** O limite de uso conta por visitante, não pelo nosso servidor.
- **Cidade escolhida na lista, sem pedir localização.** Só as coordenadas da sede são enviadas.
- **Crédito com link na tela**, exigido pela licença dos dados (CC BY 4.0).
- **Horários no fuso da cidade**, como a API devolve, e não no do aparelho.
- **Sem alertas de risco**: o texto indica a Defesa Civil e o INMET.

## Consequência

Se o site passar a ter anúncio ou assinatura, esta ferramenta precisa de um plano pago ou de outra fonte.
