# ADR-100 — Tema de fim de ano automático pela data

**Status:** aceito

## Contexto

O dono do projeto pediu um tema de Natal e, no dia seguinte, um de ano novo.

## Decisão

- **Automático, pela data do aparelho** (`utils/season.ts`): Natal de 1º a 25/12, ano novo de 26/12 a 1º/01, todo ano. Trocar de tema não exige deploy, e o site volta ao normal sozinho.
- **Sobre o tema Matrix (ADR-072), não no lugar dele:** mudam as cores e os símbolos da chuva, entram um pisca-pisca no cabeçalho e uma saudação na home. O verde da interface fica, porque há centenas de cores fixas nos formulários.
- **Fogos no ano novo**, desenhados no mesmo canvas, em média um a cada 2 segundos.
- **`?tema=natal` e `?tema=ano-novo`** mostram um tema fora da data, para conferir o visual.
- **Movimento reduzido:** o pisca-pisca não anima e a chuva fica parada, como antes.

## Consequência

O tema é escolhido ao abrir a página: quem deixa a aba aberta na virada do dia só vê a troca ao recarregar. Quem está com a data do aparelho errada vê o tema dessa data.
