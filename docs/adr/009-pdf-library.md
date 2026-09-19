# ADR-009 — @cantoo/pdf-lib para operações de PDF

**Status:** aceito

## Contexto

V0.3 precisa de operações de PDF (SKILL.md §6): juntar, separar/selecionar páginas, comprimir, PDF↔imagem. SKILL.md §72 exige avaliar manutenção, segurança, operações necessárias, compatibilidade Node e desempenho antes de escolher.

## Decisão

`@cantoo/pdf-lib` para as operações que são manipulação pura de PDF (juntar, selecionar páginas, imagem→PDF): merge/split/criação de páginas, sem depender de binário de sistema.

Compressão real e PDF→imagem exigem renderizar o PDF — isso não é uma operação de manipulação de estrutura, precisa de um motor de rasterização. Ficam para uma decisão separada (binário de sistema: `ghostscript`/`poppler-utils`, ambos já disponíveis neste ambiente), fora do escopo desta ADR.

## Motivo

- `pdf-lib` (pacote original, `Hopding/pdf-lib`) é a biblioteca pura-JS mais usada para este tipo de operação, mas está sem release desde 2022 — risco de manutenção real.
- `@cantoo/pdf-lib` é um fork ativamente mantido (última publicação: dias atrás), mesma API/documentação do original, mesma licença MIT — troca é praticamente drop-in.
- Pura JS/TS: sem dependência de sistema, sem mais um `sudo apt install` (diferente do Postgres e do Tesseract). Instala com `npm install` normal.
- Cobre exatamente as operações estruturais planejadas para o primeiro corte de V0.3 (juntar, selecionar páginas).

## Consequências

- Compressão de PDF (§6) e conversão PDF↔imagem exigem uma decisão separada (motor de rasterização), registrada quando essas operações forem implementadas.
- Como qualquer fork, depende da Cantoo continuar mantendo — se isso mudar no futuro, reavaliar (a API compatível com o original limita o custo de trocar de novo).
- Arquivos de PDF recebidos devem ser validados pela assinatura binária real (`%PDF-`), não por extensão/Content-Type, seguindo o mesmo padrão já usado para imagens (SKILL.md §68).
