# ADR-088 — Texto explicativo por ferramenta (SEO): categoria Produtividade, e correções em datas, contagem regressiva e conversor

**Status:** aceito

## Contexto

Sexta rodada do texto explicativo (ADR-075 a 080): as 8 ferramentas de Produtividade. Seguindo a lição do ADR-080, conferi os formulários com entradas no formato brasileiro e com datas de fim de mês antes de escrever. Apareceram quatro bugs, todos já em produção:

- **Dias negativos** na diferença entre datas e na calculadora de idade: de 31/01/2021 a 01/03/2021 dava "0 ano(s), 1 mês(es) e -2 dia(s)", e de 30/01 a 01/03, "-1 dia". O algoritmo pegava emprestado o mês anterior uma vez só, e fevereiro tem menos dias que janeiro. O teste antigo desse caso conferia só `months >= 0`, por isso passava.
- **Aniversário inconsistente**: no próprio dia do aniversário aparecia "Faltam 365 dia(s)". Para quem nasceu em 29/02, num ano não bissexto, em 28/02 a idade ainda dizia "11 meses e 30 dias" e o aniversário dizia "faltam 365 dias" (já teria passado).
- **Contagem regressiva** lia os minutos com `Number()`: "1,5" virava `NaN` e o botão Iniciar simplesmente não fazia nada, sem mensagem.
- **Conversor de unidades** com `Number()`: "1,5" era recusado e "1.000" virava 1. Também aceitava temperaturas abaixo do zero absoluto ("-300 °C" → "-26,85 K"). E a linha do resultado relia o campo, então mudava se a pessoa continuasse digitando depois de converter.

## Decisão

- **Meses pela regra do Código Civil** (art. 132, § 3º: o prazo de meses e anos vence "no dia de igual número do de início, ou no imediato, se faltar exata correspondência"). Novo `addMonths` em `utils/dateDifference.ts`: quando o dia não existe no mês de destino, vale o dia 1º do mês seguinte. `calendarDiff` conta quantos meses inteiros cabem e o resto em dias, então dias e meses nunca são negativos.
  - Assim, 31/01 → 01/03 é 1 mês; 31/01 → 28/02 são 28 dias.
  - Quem nasceu em 29/02 completa ano em 01/03 nos anos não bissextos. A alternativa (28/02, que muita gente usa para comemorar) foi descartada: a idade e o aniversário precisam usar a mesma regra, e a regra legal brasileira é a do dia seguinte.
- **Próximo aniversário** calculado com o mesmo `addMonths`. No próprio dia são 0 dias, e o formulário mostra "Hoje é o aniversário! 🎉".
- **Contagem regressiva** e **conversor** passam a usar `parseNumberInput` (ADR-080). A contagem mostra um erro em vez de ignorar o clique.
- **Zero absoluto**: `convertUnit` recusa temperatura abaixo de -273,15 °C, com `reason` estável para o formulário traduzir (mesmo padrão do ADR-074). O próprio zero absoluto passa, com tolerância de arredondamento (-459,67 °F → 0 K).
- O resultado do conversor guarda o valor lido e as unidades junto com a conversão.
- Texto SEO: mesmo molde. As FAQs dizem o que as ferramentas não fazem: os timers não tocam som e recomeçam ao fechar a aba ou abrir outra ferramenta; os tempos do Pomodoro são fixos; o cronômetro não marca voltas; dias úteis e calendário não consideram feriados (link para a ferramenta Feriados); só galão americano. Exemplos calculados com as funções do projeto: janeiro de 2026 com 22 dias úteis, 1º/01 ao Natal de 2026 com 358 dias, 37 °C = 98,6 °F.

## Verificação

- Testes novos para cada bug, que falham no código antigo: 10 pares de datas de fim de mês e de 29/02; varredura de todos os dias de 2023–2024 contra os 100 dias seguintes (falha no código antigo; a primeira versão, com passos de 3 e 7 dias, não pegava o bug e foi trocada); idade no dia do aniversário e em 29/02; contagem com "1,5", "abc", "0", "-2" e "1e3"; conversor com "1,5", "1.000", "2,54", o resultado estável e o zero absoluto. Suíte completa: 984/984. `tsc -b` e `oxlint` limpos.
- `npm run build`: "95 ferramentas (71 com texto explicativo)".
- nginx real + Playwright: texto e `FAQPage` nas 8 páginas sem JavaScript; no navegador, contagem com "1,5", erro com "abc", "1,5 km = 1.500 m", "-300 °C" recusado, 31/01 → 01/03 = 1 mês, 29/02/2000 em 01/03/2023 = 23 anos e "Hoje é o aniversário!", janeiro/2026 = 22 dias úteis; o link relacionado para Feriados navega; as 8 páginas a 360 px, sem rolagem lateral; nenhum erro de página.

## Consequências

- 71 de 95 ferramentas com texto. Faltam Dev Tools (19), Investidor (4) e Links (1).
- Cálculo novo com meses ou anos deve usar `addMonths`, não somar o mês e manter o dia.
