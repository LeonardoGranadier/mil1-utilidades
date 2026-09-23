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

## Revisão (2026-09-23) — girar/marca d'água/numeração/proteger/desbloquear

Cinco ferramentas novas de PDF (a pedido do usuário, junto com a navegação em menu suspenso — ver ADR-025) usam a mesma biblioteca, sem decisão de dependência nova: `page.setRotation(degrees(...))` (girar), `page.drawText(...)` (marca d'água e numeração, reaproveitando `embedFont(StandardFonts...)` e `rgb()` já indiretamente conhecidos do `fromImage`), e `doc.encrypt(SecurityOptions)`/`PDFDocument.load(bytes, { password })` (proteger/desbloquear — recurso de criptografia real que o `@cantoo/pdf-lib` já suporta, confirmado lendo os `.d.ts` antes de usar).

**Bug real encontrado e corrigido, achado testando antes de confiar na implementação**: a abordagem óbvia para "desbloquear" — `PDFDocument.load(bytes, { password })` seguido de `doc.save()` sem chamar `encrypt()` de novo — **não remove a proteção**. O `save()` deixa um objeto de trailer antigo (ainda referenciando `/Encrypt`) sobrando no arquivo resalvo, mesmo com `context.trailerInfo.Encrypt` e `context.security` genuinamente `undefined` em memória logo após o `load()` — confirmado inspecionando o PDF resultante byte a byte. O resultado: o "PDF desbloqueado" continuava pedindo a mesma senha pra abrir, silenciosamente — só descoberto porque o teste unitário tentava recarregar o resultado sem senha e falhava, não por inspeção manual.

**Corrigido** com o mesmo padrão que `merge`/`selectPages`/`split` já usam: em vez de resalvar o documento carregado, copiar as páginas para um `PDFDocument.create()` novo (`copyPages` + `addPage`) e salvar esse — um documento genuinamente novo nunca carrega a bagagem de criptografia do original. Verificado de ponta a ponta contra um servidor real rodando (não só teste unitário): `protect` seguido de `unlock` com a senha certa produz um PDF que abre sem senha nenhuma; com a senha errada, `400` com mensagem clara.
