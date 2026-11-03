# ADR-093 — PDF → Word num serviço separado de código público (pdf2docx + OCR)

**Status:** aceito (em produção desde 2026-11-03)

## Contexto

PDF → Word era o último item do SKILL.md §107.3 ainda pendente de pesquisa de viabilidade. Antes de decidir, três caminhos foram testados com quatro PDFs:

- um relatório com título, negrito, itálico, acentos, lista, tabela e imagem, convertido de .docx para PDF pelo próprio Gotenberg;
- um boletim em duas colunas gerado pelo Chrome;
- um documento de várias páginas com cabeçalho e rodapé;
- uma página escaneada.

| | Aparência | Tabela | Duas colunas | Editável | Licença |
|---|---|---|---|---|---|
| **pdf2docx** | quase idêntica | ✅ de verdade | ✅ ordem certa | ✅ | MIT, mas exige **PyMuPDF (AGPL-3.0 ou licença comercial)** |
| LibreOffice (`writer_pdf_import`) | parece boa | ❌ | — | ❌ 62 caixas de texto | MPL |
| Caseiro (pdfplumber + python-docx) | perde fontes e cores | ✅ | ❌ **mistura as colunas** | parcial | MIT |

A comparação visual (o .docx renderizado de volta em PDF) mudou a leitura das métricas. O caseiro tinha 100% do texto, mas juntou os três itens da lista numa linha só. O LibreOffice parece bom, mas é uma "foto" de caixas soltas.

Limitações do pdf2docx observadas: os marcadores de lista somem, parágrafos de várias linhas podem sair divididos, e cabeçalho e rodapé entram como texto no corpo. No PDF escaneado, **todos** os caminhos geram um .docx vazio. Já o tesseract (português, já instalado no backend) leu a página quase sem erro.

O repositório do site é **privado**. A AGPL exige que quem usa o programa pela rede possa obter o código dele.

## Opções consideradas

1. **Serviço separado com o código publicado (escolhida pelo usuário, recomendada).**
2. Licença comercial da Artifex: preço sob consulta.
3. API externa (Adobe etc.): o arquivo sairia da infraestrutura do site, o que contradiz a FAQ de privacidade, e teria custo e limites.
4. Versão caseira: falhou em duas colunas e em listas.

## Decisão

- **Serviço `mil1-pdf-para-word`** em repositório **público** próprio (`LeonardoGranadier/mil1-pdf-para-word`, AGPL-3.0-or-later, texto oficial do gnu.org). Só a rede privada do Railway, com autenticação básica comparada em tempo constante, como o Gotenberg (ADR-085). O site continua privado: ele só conversa com o serviço por HTTP.
  - FastAPI + uvicorn, Python 3.13, usuário sem privilégios.
  - Dependências com versões exatas. **PyMuPDF 1.28.2**: a 2.x passou a exigir `pymupdf_layout` e `pymupdf4llm`, publicados sem nenhuma licença declarada (conferido no pacote), além de `onnxruntime`.
  - PDF com texto vai para o pdf2docx. PDF escaneado (menos de 20 caracteres por página, em média) vai para o OCR: página renderizada pelo PyMuPDF, lida pelo tesseract em `por+eng`, linhas juntadas em parágrafos (palavra hifenizada emendada) e quebra de página entre as páginas.
  - A conversão roda num **processo filho** com `RLIMIT_AS` de 1,5 GB e timeout de 180 s. No timeout, `killpg` encerra o grupo inteiro, inclusive o tesseract. Página gigante é renderizada com dpi reduzido (até 25 milhões de pixels).
  - Limites medidos, e não chutados: ~0,4 s por página com texto e ~4,5 s por página escaneada, pico de ~230 MB. Daí 20 MB, **50 páginas** com texto e **20 páginas** escaneadas.
  - Erros com `code` e mensagem em português: `not_pdf`, `too_large`, `encrypted`, `damaged`, `too_many_pages`, `too_many_pages_ocr`, `empty`, `timeout`.
  - `Content-Length` acima do limite é recusado antes de o Starlette ler o multipart. `/docs`, `/redoc` e `/openapi.json` ficam desligados.
  - `--host ''` em vez de `--host ::`: com `::`, o asyncio liga `IPV6_V6ONLY`, e o IPv4 era recusado (visto testando).
- **Backend**:
  - `POST /api/v1/pdf/to-word` (202 + `jobId`), na fila BullMQ `pdf-to-word` com concorrência 1, e `GET /to-word/:jobId[/result]`.
  - Validação pela assinatura do PDF (`createPdfParseFilePipe`). O limite de 20 MB já sai da regra `/pdf/` de `upload-limits.ts`.
  - Cliente `convert-pdf-to-word.ts`: só repassa a mensagem de códigos conhecidos, trata 401/403/5xx/rede como "indisponível" e exige ZIP de até 50 MB. Sem `PDF_TO_WORD_*`, responde 503 na hora.
  - O resultado de arquivo das filas ganhou `note` opcional, guardado no job e devolvido no status quando `completed`. É por ele que o Word feito por OCR chega com o aviso.
- **Frontend**: ferramenta `pdf/pdf-para-word` ("PDF → Word", 📃) no grupo Converter, ao lado de Word → PDF.
  - Formulário bilíngue, com o aviso de OCR e link "Código-fonte do conversor" para o repositório público.
  - O .docx baixado leva o nome do PDF.
  - Texto SEO dizendo o que a ferramenta não faz, palavras-chave da busca e tradução EN.
- `docker-compose.yml` faz o build do serviço direto do repositório público. `.env.example`, `DEPLOY.md`, `API.md` e `SECURITY.md` foram atualizados.

## Verificação

- **Serviço** (dentro da imagem real, com o tesseract): 19 testes com PDFs reais.
  - O relatório mantém texto, acentos, tabela e imagem. As duas colunas saem em ordem. O escaneado vai para o OCR com parágrafos inteiros.
  - PDF com senha, danificado, em branco e arquivo que não é PDF recebem cada um o seu código.
  - Limite de páginas, inclusive o do OCR, e upload grande recusado antes da leitura.
  - Timeout encerra o processo, e o limite de memória dá falha controlada sem derrubar o servidor.
  - Página de 200 × 200 polegadas sai com dpi reduzido; arquivos temporários são apagados; não há documentação da API exposta.
- **Carga**: 10 páginas em 4,4 s, 50 páginas (50 tabelas, seções em ordem) em 19,7 s, escaneado de 10 páginas em 44,5 s, pico de 233 MB.
- **Backend**: unitários do cliente (URL, autenticação, nome, mensagens por código, 401/403/5xx/rede, resposta que não é ZIP, tamanho, sem configuração). e2e contra o serviço real e Redis: relatório → .docx com texto e tabela, sem `note`; escaneado → `note` e texto; PDF com senha → mensagem; .docx renomeado e envio sem arquivo → 400; sem configuração → 503; job inexistente → 404.
- **Navegador real** (serviço + Redis + backend compilado + front buildado), 11/11:
  - PDF com texto baixa `relatorio.docx` com título, acentos e tabela, sem aviso;
  - escaneado mostra o aviso e traz o texto reconhecido;
  - PDF com senha e arquivo que não é PDF recebem a mensagem certa;
  - o link do código-fonte aparece;
  - `FAQPage`, 360 px sem rolagem lateral, a busca "pdf para word" acha a ferramenta, nenhum erro de página.

- **Produção (2026-11-03)**: serviço `pdf-para-word` no Railway, **sem domínio** (`railway domain list` vazio), build em ~90 s, healthcheck ok, variáveis do backend por referência.
  - **A primeira conversão real falhou**: todo PDF dava "danificado". O log mostrou `OpenBLAS error: Memory allocation still failed`. O contêiner enxerga **48 núcleos** (`railway ssh … nproc`); localmente são 4. A OpenBLAS (do NumPy) reserva um buffer por núcleo e passou do `RLIMIT_AS` de 1,5 GB do processo filho. Simular mais núcleos localmente não reproduz, porque a OpenBLAS limita as threads aos núcleos reais.
  - Correção no serviço (`3355e69`): `OPENBLAS_NUM_THREADS=1`, `OMP_NUM_THREADS=1` e `OMP_THREAD_LIMIT=1` no processo filho. O tesseract com uma thread foi **mais rápido** que com OpenMP (10 páginas escaneadas: 54 s contra 83 s). As páginas passaram a ser lidas em paralelo, até 4 por vez: 12 s localmente. Um teste novo garante que a ordem das páginas se mantém.
  - Depois da correção, em produção: relatório → `completed` em ~3 s; escaneado → `completed` com `note`; 50 páginas em 12 s; 10 escaneadas em 8 s. O roteiro do navegador no site real passou 11/11.

## Consequências

- Teste local não reproduz o hardware de produção: limites de memória por processo (`RLIMIT_AS`) precisam considerar bibliotecas que dimensionam buffers pelo número de núcleos. Conferir `nproc` no contêiner real.
- Mais um serviço no Railway, com custo de memória enquanto ligado. A imagem tem ~840 MB (OpenCV e NumPy do pdf2docx, mais o tesseract).
- Mudanças no conversor vão para o repositório público. Atualizar PyMuPDF ou pdf2docx é decisão explícita: rodar os testes de lá e conferir as conversões de exemplo.
- Quem usa a ferramenta tem o link para o código, e isso cumpre a AGPL (§13) na interpretação usual. Não é parecer jurídico.
