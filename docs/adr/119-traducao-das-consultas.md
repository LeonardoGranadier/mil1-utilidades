# ADR-119 — Tradução EN: consultas de Utilitários

**Status:** aceito

## Contexto

Levantamento de 2026-12-26: 67 telas ainda só em português (Dev Tools 19, Utilitários 17, Áudio e vídeo 12, PDF 11, Matemática e Finanças 8). Esta rodada cobre 6 de Utilitários: CEP, CNPJ, feriados, FIPE, conversor de moedas e localizador de IP. O molde é o do ADR-068/073 (`TEXT` no próprio formulário).

## Decisão

- **Textos que vêm prontos das fontes** (feriado, combustível, situação do CNPJ, mês e preço da FIPE) são traduzidos em `utils/publicDataEnglish.ts`. O que não estiver na lista aparece como veio. A atividade da empresa (CNAE) fica em português, e a tela avisa.
- **Erros do servidor** dessas consultas são traduzidos no front, por uma lista em `services/serverMessages.ts`. O backend continua respondendo em português, e uma mensagem fora da lista aparece em português. Resolve aos poucos a pendência do ADR-068, sem mudar a API.
- **Números digitados seguem o idioma do site.** Em inglês, `parseNumberInput` lê "1,000" como mil; antes lia 1. Vale para todas as calculadoras que o usam.

## Erros corrigidos junto

- O conversor de moedas mandava o texto cru ao servidor: "49,90" era recusado e "1.000" convertia 1. Agora usa `parseNumberInput` e mostra o valor lido no resultado.
- CEP de cidade com CEP único mostrava só uma vírgula no lugar da rua e do bairro.
- A FIPE usa o "ano" 32000 para veículo novo, e a tela mostrava esse número. Agora aparece "Zero km".

## Consequência

Faltam 61 telas, em próximas rodadas. Se alguém mudar uma mensagem de erro no backend, precisa atualizar a lista do front; senão ela volta a aparecer em português no site em inglês.
