# ADR-014 — jszip para separar PDF em múltiplos arquivos

**Status:** aceito

## Contexto

Último item pendente da V0.3 (SKILL.md §40): "separar PDF" — deixado como backlog porque `select-pages` já cobre extrair/reordenar páginas em UM PDF, e separar em N arquivos exigiria devolver múltiplos arquivos de uma vez, algo que nenhum outro endpoint do projeto faz ainda (todos retornam um único `StreamableFile`).

## Decisão

`POST /api/v1/pdf/split`: recebe um PDF + campo `groups` (grupos de páginas separados por `;`, cada grupo no mesmo formato de `select-pages`, ex.: `"1-3;4-6;7"`). Cada grupo vira um PDF (reaproveitando `parsePageSelection` já testado), todos empacotados num `.zip` (`parte-1.pdf`, `parte-2.pdf`, ...) via `jszip`.

## Motivo

- Reaproveita quase toda a lógica já testada de `select-pages` (`parsePageSelection`) — só foi necessário um parser fino a mais (`parseGroupSelections`, `modules/pdf/parse-group-selection.ts`) para dividir a string em grupos e nomear qual grupo falhou na mensagem de erro.
- `jszip` (não `archiver`): todo o projeto já é 100% baseado em Buffer em memória (nenhum outro endpoint usa streaming) — `zip.file(nome, buffer)` + `zip.generateAsync({type:'nodebuffer'})` encaixa nesse padrão sem introduzir um paradigma novo. `archiver` é stream-first, exigiria pontes desnecessárias.
- `MAX_SPLIT_GROUPS = 50`: teto simples contra abuso (muitos grupos de 1 página cada), mesmo espírito do `MAX_MERGE_FILES` em `pdf/merge`. Split não passa por processo filho (só pdf-lib + jszip, JS puro), então não precisou do `@HeavyJob()` (ADR-013) — mas ainda vale limitar a quantidade de trabalho por requisição.

## Consequências

- **Achado testando manualmente com `curl`:** `-F "campo=1;99"` não envia o valor `"1;99"` literal — a sintaxe do `-F` do curl usa `;` para separar modificadores (`type=`, `filename=`), então tudo depois do `;` nesse formato é silenciosamente descartado. Só o grupo `"1"` chegava ao servidor, mascarando um teste de rejeição como se fosse um bug real no endpoint (retornava `201` em vez do `400` esperado). Resolvido usando `--form-string` (valor literal, sem o parser de modificadores do curl). Vale lembrar disso para qualquer teste manual futuro que envie um valor com `;` via `-F`.
- Nomes de arquivo fixos (`parte-N.pdf`, sequencial pela ordem dos grupos) — sem tentar inferir um nome "melhor" a partir do conteúdo.
