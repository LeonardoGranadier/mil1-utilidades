# ADR-010 — poppler-utils (pdftoppm) para PDF → imagem

**Status:** aceito

## Contexto

`POST /api/v1/pdf/to-image` (V0.3) precisa renderizar uma página de PDF como imagem — diferente de merge/select-pages/from-image, isso não é manipulação de estrutura (ADR-009 cobre só isso com `@cantoo/pdf-lib`), exige um motor de rasterização real.

## Decisão

`poppler-utils` (binário `pdftoppm`), já disponível neste ambiente (sem precisar de `sudo apt install` adicional). Mesmo padrão de processo filho seguro já usado para o Tesseract (ADR-008): `spawn`, argumentos fixos, nunca concatenar entrada do usuário no comando.

## Motivo

- Ferramenta padrão, leve, específica para essa tarefa (diferente do Ghostscript, que é mais pesado e genérico).
- Já instalado neste ambiente — sem custo adicional de setup.
- CLI estável, com validação própria de intervalo de páginas (rejeita página inexistente com código de saída não-zero, sem precisar duplicar essa checagem no backend).

## Consequências

- **Diferente do Tesseract**, `pdftoppm` não escreve em stdout — só aceita um caminho de arquivo real como prefixo de saída (confirmado testando: `-` como prefixo cria um arquivo chamado literalmente `-.png`, não escreve no stream). A entrada (PDF) continua podendo vir por stdin.
- Isso exige tocar o disco pela primeira vez neste projeto para uma operação de processamento: arquivo de saída em `os.tmpdir()`, nome gerado com `crypto.randomUUID()` (nunca derivado de entrada do usuário), sempre apagado em `finally` — o padrão "armazenamento temporário" do SKILL.md §22/§23, até agora só teórico no projeto.
- Timeout e limite de tamanho aplicados na chamada do processo, mesmo padrão do OCR.
- Converte uma página por vez (parâmetro `page`, padrão 1). Converter o documento inteiro (todas as páginas) exigiria devolver múltiplos arquivos — fica para quando/se isso for pedido.
