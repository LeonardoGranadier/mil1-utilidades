# ADR-085 — Word → PDF com Gotenberg (LibreOffice) em serviço separado

**Status:** aceito

## Contexto

A busca nova (ADR-081/082) mostrou que "transformar word em pdf" não tinha ferramenta, e o usuário pediu uma. Converter `.docx` em PDF com fidelidade (fontes, tabelas, cabeçalho e rodapé, quebras de página) exige um processador de texto de verdade no servidor. Na prática é o LibreOffice. No navegador, a conversão com mammoth.js mais a impressão do navegador perde layout de página, cabeçalho, rodapé e colunas.

O LibreOffice lê formatos complexos e tem histórico de falhas de segurança no leitor de documentos. Dentro do backend principal, um documento malicioso rodaria ao lado de `DATABASE_URL`, da chave da OpenAI e da rede privada (Postgres, Redis, media-api).

## Opções consideradas

1. **Serviço separado (escolhida pelo usuário, recomendada).**
2. LibreOffice dentro da imagem do backend: mais simples, mas sem isolamento, e a imagem cresceria uns 350 MB.
3. No navegador (mammoth.js): grátis e privado, mas não é um "Word para PDF" de verdade.

## Decisão

- **Gotenberg `8.39.0-libreoffice`** (versão fixa; variante só com LibreOffice, sem Chromium), em `gotenberg/Dockerfile` + `railway.json`. Serviço `gotenberg` no Railway **sem domínio público**: só a rede privada, mesmo modelo do media-api (ADR-070). A imagem já roda como usuário sem privilégios. Toda opção de segurança fica no Dockerfile, comentada:
  - `--api-enable-basic-auth`: só o backend usa;
  - `--api-disable-download-from` e `--webhook-disable`: o Gotenberg não faz requisições a URLs recebidas;
  - `--pdfengines-disable-routes`: rotas não usadas ficam desligadas;
  - `--libreoffice-deny-private-ips` e `--libreoffice-deny-public-ips`: o documento não acessa nenhuma rede;
  - `--api-body-limit=25MB`, `--api-timeout=60s` e `--libreoffice-max-queue-size=5`;
  - `--libreoffice-idle-shutdown-timeout=5m`: LibreOffice ocioso é desligado, para economizar memória.
- **Backend** (`modules/pdf`): `POST /api/v1/pdf/from-word` (202 + `jobId`), `GET /from-word/:jobId` e `GET /from-word/:jobId/result`, na fila BullMQ `word-to-pdf` (ADR-020) com concorrência padrão 1 (`WORD_TO_PDF_QUEUE_CONCURRENCY`).
  - **Validação pelo conteúdo** (`detect-document-type.ts`): `.docx` (ZIP com `word/document.xml`), `.odt` (ZIP cujo `mimetype` é exatamente o de texto ODF) e `.doc` (OLE com fluxo `WordDocument`). Planilhas e apresentações nos mesmos contêineres (`.xlsx`, `.xls`, `.ods`) são recusadas.
  - `.docx` **com senha** vira um OLE com `EncryptedPackage` e recebe a mensagem específica ("protegido por senha, remova a senha"), não a genérica de "não reconhecido".
  - O nome enviado ao LibreOffice é `documento.<tipo detectado>`, nunca o nome do usuário.
  - Cliente (`convert-document-to-pdf.ts`): autenticação básica, timeout de 90s, resposta precisa começar com `%PDF-` e ter até 50 MB. 4xx do Gotenberg vira "não foi possível converter (senha?)"; 401/403/5xx/rede viram "indisponível". Detalhes só no log.
  - Sem `GOTENBERG_URL/USERNAME/PASSWORD`, o envio responde **503 na hora**, sem criar job, e o resto do backend sobe normal.
- **Frontend**: ferramenta `pdf/word-para-pdf` ("Word → PDF", 📝) no grupo Converter. Formulário bilíngue. O PDF baixado leva o nome do documento ("Relatório.docx" vira "Relatório.pdf"). Texto de SEO e palavras-chave da busca incluídos.
- `docker-compose.yml` ganhou o serviço `gotenberg` sem porta exposta. `.env.example` documenta as variáveis.

## Verificação

- **Isolamento de rede, com honestidade**: montei três documentos-isca apontando para um servidor "atacante" que registra acessos (imagem vinculada em `.docx`, campo `INCLUDEPICTURE` e imagem vinculada em ODF). Também confirmei que o contêiner alcança esse servidor. **Nem o Gotenberg com configuração padrão buscou as imagens**: o LibreOffice 26.8 não atualiza vínculos ao converter. Então o efeito de `--libreoffice-deny-*` **não pôde ser demonstrado**; essas opções ficam como segunda camada, para caso uma versão futura ou outro vetor volte a buscar na rede. Comprovado de fato:
  - sem senha → 401;
  - `downloadFrom` para o atacante → 400, sem acesso;
  - cabeçalho de webhook para o atacante → ignorado, sem acesso;
  - rota de juntar PDFs → 404.
- **Fixtures reais** (`backend/test/fixtures/sample-*`): `.docx` montado à mão; `.odt`, `.doc`, `.xlsx` e `.xls` gerados pelo LibreOffice; `.docx` com imagem incorporada; `.docx` criptografado de verdade com `msoffcrypto-tool`. A primeira tentativa, pela opção de senha do LibreOffice na linha de comando, gerou um arquivo **sem** criptografia, e o `manifest.xml` mostrou isso antes de o teste ser aceito.
- Unitários do backend: detecção (planilhas reais recusadas, ODF de planilha e `text-master` recusados, arquivo com senha reconhecido) e cliente com `fetch` simulado (URL, autenticação, nome por tipo, 4xx/401/403/5xx/rede, corpo não PDF, tamanho, sem configuração). Suíte: 292/292. O teste de transcrição com whisper real falhou uma vez sob carga da suíte paralela e passou sozinho, com e sem esta mudança: instabilidade já existente.
- e2e contra o Gotenberg local (imagem final de `gotenberg/`) e Redis real: `.docx`, `.odt`, `.doc` e `.docx` com imagem convertidos em PDFs de 2 páginas; planilhas renomeadas `.docx`/`.doc`, PDF renomeado e envio sem arquivo → 400; arquivo com senha → 400 com a mensagem certa; sem configuração → 503; job inexistente → 404. Sem `GOTENBERG_*`, como no CI, as conversões são puladas e o resto passa.
- Fidelidade conferida no PDF: A4, cabeçalho e rodapé nas duas páginas, acentos, tabela com bordas, imagem incorporada preservada (`pdfimages`). Fontes no contêiner: Calibri → Carlito, Cambria → Caladea, Arial/Times New Roman/Courier New → Liberation (todas com as mesmas medidas); Verdana e Comic Sans → Noto Sans (medidas diferentes). O FAQ diz exatamente isso.
- Navegador real (Vite + backend compilado + Redis + Gotenberg): os três formatos e o `.docx` com imagem são convertidos e baixados em ~2s, com conteúdo conferido por `pdftotext`. Arquivo com senha e planilha mostram a mensagem certa. 360px sem rolagem horizontal, sem erros de JavaScript.
- Memória medida: ~86 MB logo após uma conversão.
- **Produção (2026-11-01)**: serviço `gotenberg` no Railway, região sfo, **sem domínio** (`railway domain list` vazio), build em ~45s. Pela API pública: `.docx`, `.odt`, `.doc` e `.docx` com imagem → 202 e PDFs A4 de 2 páginas, com cabeçalho e acentos; a imagem incorporada foi conferida com `pdfimages`. Arquivo com senha e planilha renomeada → 400 com a mensagem certa. Navegador real (Playwright) em `www.mil1utilidades.com.br`: conversões em 1–3s, PDF baixado com o nome do documento, sem erros de JavaScript, 360px sem rolagem horizontal. Memória no Railway: 113 MB no pico.
- O Railway recusou apontar `railwayConfigFile` pela API ("Config as Code is deprecated"). Por isso, diretório-raiz, healthcheck, `watchPatterns` e política de reinício foram gravados direto na instância do serviço (`serviceInstanceUpdate`), com os mesmos valores do `gotenberg/railway.json`. Esse arquivo continua no repositório como documentação. Os passos estão em `docs/DEPLOY.md`.

## Consequências

- Mais um serviço no Railway (custo de memória enquanto ligado; o LibreOffice desliga após 5 min ocioso).
- Atualizar o Gotenberg é decisão explícita: trocar a tag em `gotenberg/Dockerfile` e repetir as verificações deste ADR.
- O Docker Hub é a única origem da imagem (não há espelho no ECR nem no GHCR). Se o builder do Railway levar 429 (como em 2026-10-09), é só tentar o deploy de novo.
- Fora de escopo aqui: PDF para Word. Planilhas e apresentações vieram no **ADR-086**, que também trocou a fila `word-to-pdf` por `office-to-pdf` e passou a tratar o 500 de arquivo danificado.
