# ADR-036 — Categoria "Produtividade", 7 ferramentas, 100% client-side

**Status:** aceito

## Contexto

Terceiro item extraído da triagem de um prompt externo (GPT) que o usuário trouxe para avaliação (`SKILL.md` §106.1) — mesma origem dos ADR-034 (Dev Tools) e ADR-035 (Matemática e Finanças). Lista original: Pomodoro, cronômetro, contagem regressiva, diferença entre datas, calculadora de idade, dias úteis, conversor de unidades — sem consolidação necessária desta vez, os 7 itens viraram 7 ferramentas.

## Decisão

Categoria nova, "Produtividade" (`produtividade`), 7 ferramentas, 100% client-side, sem dependência nova:

- **Pomodoro** (`pomodoro`): ciclos de foco (25min)/pausa curta (5min)/pausa longa (15min a cada 4 ciclos).
- **Cronômetro** (`cronometro`): conta o tempo decorrido, com pausar/continuar/zerar.
- **Contagem regressiva** (`contagem-regressiva`): usuário define minutos, conta até zero.
- **Diferença entre datas** (`diferenca-datas`): anos/meses/dias entre duas datas, mais o total em dias corridos.
- **Calculadora de idade** (`calculadora-idade`): idade exata a partir do nascimento, mais dias até o próximo aniversário.
- **Dias úteis** (`dias-uteis`): conta segunda a sexta entre duas datas — **não considera feriados** (ver Motivo).
- **Conversor de unidades** (`conversor-unidades`): comprimento, peso, volume e temperatura, com todas as unidades de cada categoria selecionáveis nos dois lados.

Categoria ganha `groups` — "Temporizadores", "Datas", "Conversões".

## Motivo

### Timers de verdade (Pomodoro, cronômetro, contagem regressiva): lógica de transição separada do `setInterval`

Diferente de todas as ferramentas client-side anteriores (ADR-028/031/032/034/035), que são só cálculo/transformação síncrona, estas três têm estado que muda sozinho com o tempo. Para manter a mesma testabilidade sem mock das demais, a régua de decisão (`utils/pomodoro.ts`: qual a próxima fase, quanto dura cada fase) fica pura e testável sem timer nenhum — só o `setInterval` real (decrementando contra `Date.now()`, não um contador ingênuo que acumula deriva) fica no componente. `formatDuration()` (novo, compartilhado pelas três) também é puro.

**Achado real escrevendo os testes**: `userEvent` (biblioteca de simulação de clique/digitação) trava (deadlock) quando combinado com `vi.useFakeTimers()` — mesmo com a opção `delay: null` documentada pra esse cenário. A causa é o próprio `userEvent` agendar parte da sua simulação via timer real internamente, que fica congelado junto com todos os outros quando os fake timers estão ativos. Resolvido usando `fireEvent` (dispara o evento DOM direto, sem depender de nenhum timer) em todo teste que mistura clique/digitação com `vi.advanceTimersByTimeAsync()` — `userEvent` continua sendo a escolha certa pras outras ~100 suítes de teste do projeto, que não usam fake timers.

### Dias úteis sem feriados — decisão explícita, não esquecimento

O site já tem uma fonte de feriados nacionais (`GET /api/v1/utilities/feriados/:ano`, BrasilAPI, ADR-029) — dava pra fazer a contagem de dias úteis considerar isso. Não foi feito aqui de propósito: essa ferramenta é uma das 7 desta leva "100% client-side, zero dependência" (mesmo princípio do ADR-034/035); puxar o feriados quebraria essa consistência (a única ferramenta de Produtividade que chamaria o backend) e feriados **estaduais/municipais** continuam sem fonte gratuita confiável (mesma limitação já registrada no ADR-029) — uma contagem de dias úteis "quase certa" (só nacional, faltando estadual) pode ser pior que uma claramente rotulada como "não considera feriados". A UI deixa isso explícito no aviso da ferramenta. Integração com feriados fica como possível melhoria futura, não uma lacuna escondida.

### Conversor de unidades: 4 categorias, não uma lista genérica de "todas as unidades do mundo"

Escopo deliberadamente restrito a comprimento, peso, volume e temperatura (as 4 categorias mais pedidas em calculadoras do gênero) com as unidades mais comuns de cada uma (ex.: comprimento cobre métrico + imperial — mm/cm/m/km e in/ft/yd/mi) — evita uma tabela enorme de unidades de nicho que ninguém usaria, mesmo racional de escopo do ADR-030 (câmbio: 29 moedas do Frankfurter, não uma lista arbitrária maior).

## Verificação

37 testes de lógica pura (`utils/*.spec.ts`) + 27 de componente, incluindo os 3 timers com `vi.useFakeTimers()`/`vi.advanceTimersByTimeAsync()` avançando tempo de verdade (não só mockando o retorno de uma função) — confirmado que o Pomodoro transiciona de fase corretamente após 25 minutos simulados, que pausar um cronômetro/contagem regressiva realmente para de contar, e que retomar não perde o tempo já decorrido/restante. Suíte completa do frontend: 104 arquivos/374 testes, `tsc`/lint/build de produção limpos. Bundle principal cresce ~4,3KB gzip pras 7 ferramentas juntas.

**Mesma limitação das ADRs anteriores desta série**: sem acesso à extensão do Chrome nesta sessão — verificação via testes de componente com render real e avanço de tempo simulado, não inspeção visual num navegador de verdade.

## Consequências

- `docs/API.md` não ganha entrada nova — categoria inteira sem backend.
- `SKILL.md` §106.1: Produtividade considerado implementado. Restam: geradores adicionais (senha/Lorem Ipsum/cores), busca global de ferramentas, favoritos/histórico local, PWA.
- O cálculo de meses foi trocado no **ADR-088** (regra do Código Civil, sem dias negativos; 29/02 faz aniversário em 01/03 nos anos não bissextos).
