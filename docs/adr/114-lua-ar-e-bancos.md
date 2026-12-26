# ADR-114 — Fases da Lua, qualidade do ar e códigos de bancos

**Status:** aceito

## Decisão

- **Fases da Lua sem API**, pelas fórmulas de Jean Meeus (Astronomical Algorithms, capítulos 48 e 49). Comparadas com as do Observatório Naval dos EUA em 2024, 2026, 2027 e 2035, a diferença foi de no máximo 2 minutos.
- **O desenho segue o hemisfério sul**: a parte iluminada cresce a partir da esquerda.
- **Qualidade do ar pelo Open-Meteo** (modelo CAMS, do Copernicus), com crédito na tela. Vale a mesma condição do ADR-111: site sem anúncio e sem assinatura.
- **AQI dos Estados Unidos**, com aviso de que não se compara ao índice brasileiro (IQAr). O IQAr usa médias de medidores, que o modelo não tem.
- **Códigos de bancos pela BrasilAPI.** A lista inteira é baixada uma vez, e a busca acontece no navegador.
- **Apelidos escritos à mão** para bancos que ninguém procura pelo nome oficial, como o Nubank.

## Consequência

Um banco que mudar de nome popular exige ajuste em `utils/banks.ts`.
