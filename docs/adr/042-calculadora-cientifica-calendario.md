# ADR-042 — Calculadora científica e Calendário

**Status:** aceito

## Contexto

Dois itens do `SKILL.md` §107.2 (segunda triagem revisada, depois que a primeira passada por tema deixou passar itens concretos) — **calculadora científica** (Matemática e Finanças) e **calendário** (Produtividade). Ambos viáveis sem decisão grande, 100% client-side, mesmo molde já validado desde o ADR-028.

## Decisão

- **Calculadora científica**: teclado de calculadora de verdade (não os campos de texto do resto de Matemática/Finanças) — operações básicas (+, -, ×, ÷, potência), funções trigonométricas (sin/cos/tan, com alternância graus/radianos), raiz quadrada, quadrado, log₁₀, ln, inverso (1/x), constantes π/e, ±, limpar, apagar (⌫). Modelo de **execução imediata** (cada tecla aplica na hora), igual a uma calculadora física — não um parser de expressão em texto livre, escolha deliberada (ver Motivo).
- **Calendário**: visualização de um mês (grade dominical, domingo a sábado), navegação entre meses (‹/›), botão "Hoje" pra voltar ao mês atual, dia de hoje destacado.

## Motivo

### Calculadora de execução imediata, não parser de expressão

A alternativa óbvia — um campo de texto onde o usuário digita `2+3*sin(90)` — exigiria escrever (ou trazer uma dependência pra) um parser de expressão matemática de verdade, com precedência de operadores, parênteses, funções. O modelo de execução imediata (cada tecla já aplica a operação, como numa calculadora física ou a calculadora do Windows/macOS) evita isso por completo — o "parser" inteiro é uma máquina de estados pequena e pura (`utils/scientificCalculator.ts`), sem `eval`/`Function` (que seriam desnecessários e uma prática insegura por padrão, mesmo sem risco real de injeção aqui) nem dependência nova.

### `Infinity`/`NaN` viram "Erro", nunca vazam pro usuário

Divisão por zero, raiz de número negativo, log de não-positivo — tudo isso produz `Infinity`/`NaN` em JavaScript. Formatados como a string `"Erro"` antes de chegar no display, em vez de mostrar `Infinity` ou `NaN` cru (que confundiria mais que ajudaria).

### Calendário: grade completa só até a semana inteira, não sempre 6 linhas

A alternativa mais simples de implementar (sempre preencher até 6 linhas/42 células, padrão comum em bibliotecas de calendário) deixaria uma linha extra vazia de dias do mês seguinte em meses que cabem em 5 semanas — visualmente um espaço desperdiçado sem função. `getCalendarMonth` completa só até a próxima semana cheia (múltiplo de 7), o suficiente pra grade nunca ficar com uma linha cortada pela metade.

### Sem feriados, sem eventos — calendário puramente de visualização

Mesma decisão já tomada pra "Dias úteis" (ADR-036: "não considera feriados, decisão explícita") — calendário nacional/estadual de feriados não tem fonte gratuita confiável e completa (mesma descoberta do ADR-029). Este calendário é só uma grade de visualização/navegação, sem marcação de evento nenhuma; se um dia isso for pedido, é uma ferramenta/decisão à parte.

## Verificação

**Achado real de CSS, pego só na verificação visual num navegador de verdade**: o primeiro rascunho da calculadora e do calendário usava cores de tema escuro (texto branco, fundo `rgba(255,255,255,...)`) — só que o painel de ferramenta ativa do site é sempre um card **claro** por cima do fundo cósmico (ver `index.css`, "tema fixo... cards precisam continuar claros"). Resultado: botões da calculadora praticamente invisíveis (texto branco sobre fundo quase branco), só perceptível numa captura de tela real, não lendo o CSS isoladamente. Corrigido usando os tokens de cor do próprio site (`--surface`/`--border`/`--text-h`/`--accent`) em vez de cores fixas assumindo um fundo escuro — reforça por que a verificação visual de verdade (não só testes automatizados, que não pegam contraste de cor) é parte do processo, não um passo opcional.

23 testes de lógica pura (18 da calculadora + 5 do calendário) + 7 de componente (4 + 3). Suíte completa do frontend: 145 arquivos/573 testes, `tsc`/lint limpos, build de produção sem regressão de tamanho (as duas ferramentas não são lazy-loaded — pequenas o bastante, ~2KB somados, mesmo critério do resto do catálogo). Verificado num navegador real (Chromium via Playwright) em 700px e 1280px: calculadora somando `2+3=5` corretamente, calendário navegando entre meses e voltando com "Hoje", dia atual destacado.

## Consequências

- `SKILL.md` §107.2: restam botão de compartilhar padronizado (maior, mexe em dezenas de ferramentas já existentes — fica pra uma rodada própria) e home page com "populares" curado à mão (mistura decisão de conteúdo/design com implementação).
