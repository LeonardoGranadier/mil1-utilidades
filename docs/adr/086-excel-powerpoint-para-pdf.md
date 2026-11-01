# ADR-086 — Excel e PowerPoint → PDF no mesmo conversor do Word

**Status:** aceito

## Contexto

O Word → PDF (ADR-085) pôs no ar um Gotenberg/LibreOffice isolado. O mesmo LibreOffice converte planilhas e apresentações, e "excel para pdf" e "powerpoint para pdf" estão entre as conversões mais buscadas. O usuário aprovou fazer as duas ferramentas sobre a mesma infraestrutura.

Planilha traz riscos que documento de texto não tinha: fórmulas que buscam na rede (`WEBSERVICE`, referência externa), macros e abas ocultas. Planilha larga também costuma sair partida em várias páginas.

## Decisão

- **Sem serviço novo.** O mesmo `gotenberg`, com as mesmas opções de segurança (ADR-085).
- **Detecção por família** (`detect-document-type.ts`). Os nove tipos são reconhecidos pelo conteúdo:
  - OOXML pela parte principal: `word/document.xml`, `ppt/presentation.xml`, `xl/workbook.xml`;
  - ODF pelo `mimetype` exato (só `text`, `spreadsheet` e `presentation`; modelos, `text-master` e desenho ficam de fora);
  - OLE pelo fluxo principal: `WordDocument`, `PowerPoint Document`, `Workbook`. O `Book` do Excel 5/95 não é aceito.
  - **Prioridade texto > apresentação > planilha**: um `.doc` com gráfico do Excel embutido também contém `Workbook`.
- **Cada rota aceita só a sua família.** O `DocumentSignatureValidator` recebe a família e tem mensagens próprias de "não reconhecido" e de "protegido por senha" para cada uma. Rotas: `POST /pdf/from-spreadsheet` (campo opcional `landscape` = `true`/`false`, validado por DTO) e `POST /pdf/from-presentation`. A `from-word` continua igual.
- **Uma fila só, `office-to-pdf`** (antes `word-to-pdf`), concorrência 1 (`OFFICE_TO_PDF_QUEUE_CONCURRENCY`). Três filas mandariam até três conversões de uma vez para um único LibreOffice, e as de trás gastariam o timeout de 60s do Gotenberg esperando lá dentro. As três rotas de status consultam a mesma fila; o id é um UUID aleatório.
- **Layout da planilha: o arquivo manda.** O conversor respeita a configuração de impressão do arquivo (área de impressão, "ajustar à largura"), como o "Salvar como PDF" do Excel. A única opção oferecida é **página deitada**, só na planilha (na apresentação deformaria o slide).
  - **`singlePageSheets` não é usado**: ele coloca as **abas ocultas** no PDF (testado: o texto da aba oculta apareceu). Na conversão padrão, elas ficam de fora.
  - O FAQ ensina o "Largura: 1 página" do Excel. Ajustar a largura automaticamente exigiria editar o arquivo antes da conversão e fica como possível passo futuro.
- **Arquivo danificado** (corrigido também no Word → PDF): o Gotenberg responde **500** com "LibreOffice failed to convert" quando não consegue abrir o arquivo. Antes, isso virava "conversor indisponível, tente em alguns minutos", e a pessoa reenviaria o mesmo arquivo. Agora esse 500 vira "pode estar danificado: abra no programa original, salve de novo". Os outros 5xx continuam como "indisponível". Era alcançável em produção: um `.docx` truncado ainda contém o nome `word/document.xml` e passa pela validação.
- **Frontend**: `OfficeToPdfForm` único, que exporta `WordToPdfForm`, `SpreadsheetToPdfForm` e `PresentationToPdfForm` (antes, `WordToPdfForm.tsx`). Ferramentas novas `pdf/excel-para-pdf` (📊) e `pdf/powerpoint-para-pdf` (📽️) no grupo Converter, com texto de SEO, traduções e palavras-chave. O limite de resultados da busca subiu de 12 para 16, porque "pdf" precisa listar as 14 ferramentas de PDF (há teste para isso).

## Verificação

- **Rede, com controle.** Iscas reais em `.xlsx`, `.xls`, `.ods`, `.pptx`, `.ppt` e `.odp`: `WEBSERVICE()`, `FILTERXML(WEBSERVICE())`, referência externa `'http://…'#Plan1.A1`, imagem vinculada e um `.pptx` montado à mão com imagem externa (`r:link`, `TargetMode="External"`). Convertidas no contêiner de produção e no Gotenberg **padrão, sem nenhuma proteção**: **zero acessos** ao servidor atacante, que era alcançável pelos contêineres (testado com `curl`). Também com fórmula **sem valor guardado** e `fullCalcOnLoad`, para forçar o recálculo: as células saíram `Err:540` ("conteúdo externo desativado") nos dois contêineres. O LibreOffice bloqueia dados externos por padrão. Como no ADR-085, o efeito de `--libreoffice-deny-*` não pôde ser isolado e fica como segunda camada.
- **Macros: não demonstrado, nem a favor nem contra.** Montei uma planilha com macro Basic no evento de abertura (`Shell("curl …")` e acesso UNO a URL). Nem com a segurança de macros zerada num perfil próprio, nem chamando a macro direto, ela fez qualquer acesso. Ou seja, **a isca não funcionou nem como controle positivo**, e o teste não prova nada. Pela documentação, documento aberto pela API não roda macro por padrão (`MacroExecutionMode` = `NEVER_EXECUTE`), mas isso não foi demonstrado aqui. A defesa principal continua sendo o isolamento do ADR-085: sem banco, sem chaves, rede só para o backend.
- **Abas ocultas**: `.xlsx` com aba oculta contendo um marcador. Conversão padrão: marcador ausente. Com `singlePageSheets=true`: presente. Por isso a opção não é usada.
- **Layout**: planilha de 13 colunas em A4 em pé sai partida (Jan–Jun e Jul–Dez sem a coluna do produto); deitada, cabem 11 colunas; com "Largura: 1 página" no arquivo, os 12 meses cabem numa folha em pé. Área de impressão respeitada (célula fora dela some; o controle sem área mostra a célula). Fórmulas calculadas (total conferido), gráfico do Excel no PDF. Apresentações: um slide por página no formato original (16:9 e 4:3), gráfico e imagem preservados, anotações do orador fora.
- **Fixtures reais** em `backend/test/fixtures/`:
  - `sample-spreadsheet.ods`, `sample-presentation.{pptx,ppt,odp}`, gerados pelo LibreOffice da própria imagem;
  - `sample-spreadsheet-protected.xlsx`, criptografado de verdade com `msoffcrypto-tool` (conferido: a senha abre e mostra o `workbook.xml`).
- **Testes**:
  - unitários: detecção dos nove tipos, prioridade no OLE, `mimetype` inexistente e `toString` recusados, validador por família, cliente com `landscape` e sem `singlePageSheets`, 500 com marcador → danificado;
  - e2e contra o Gotenberg local e Redis real: 32 testes, incluindo o `.docx` truncado → "pode estar danificado" e o PDF deitado com largura maior que a altura;
  - frontend: 917 testes. O teste "consulta uma vez por job" foi confirmado **falhando** (2 consultas) com a função de status instável que eu tinha escrito primeiro; ela agora usa `useCallback`.
  - `tsc`, `oxlint` e build limpos. O build gera 95 ferramentas (63 com texto) e 96 URLs no sitemap.
- **Navegador real** (Vite + backend compilado + Redis + Gotenberg):
  - conversões em ~2s; PDFs conferidos por `pdftotext`/`pdfinfo` (aba oculta ausente, gráfico presente, página deitada);
  - senha, arquivo corrompido e família errada com a mensagem certa, nas três ferramentas;
  - Word → PDF sem regressão;
  - 360px sem rolagem horizontal, sem erros de JavaScript.

## Consequências

- A fila mudou de nome (`word-to-pdf` → `office-to-pdf`). Um job do Word em andamento no momento do deploy se perde, como em qualquer reinício.
- As rotas e a variável de concorrência são novas, mas não há variável nova de ambiente obrigatória: o serviço `gotenberg` e as `GOTENBERG_*` do ADR-085 já servem.
- Possível passo futuro: "ajustar à largura" automático. Exigiria editar o `.xlsx`/`.ods` antes da conversão, de preferência no navegador, para não abrir ZIPs de terceiros no backend principal.
