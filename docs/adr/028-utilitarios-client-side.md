# ADR-028 — Categoria "Utilitários": primeiras 5 ferramentas rodam 100% no navegador, sem backend

**Status:** aceito

## Contexto

Usuário trouxe uma referência (print de uma grade de 12 ferramentas — gerador de código de barras, QR Code, localizador de IP, conversor de moedas, gerador de pessoas, validador de CPF/CNPJ, feriados nacionais/estaduais, consulta de CEP, consulta de CNPJ, tabela FIPE, número por extenso, validador de e-mail) pedindo pra adicionar algumas. Dado o tamanho (12 ferramentas de domínios bem diferentes), a resposta foi separar em 4 grupos por nível de dependência (`AskUserQuestion`) — usuário escolheu **todos os 4**. Este ADR cobre só o primeiro grupo, implementado primeiro por ser o mais simples/rápido: **Validador de CPF/CNPJ, Número por extenso, Validador de e-mail, Gerador de código de barras, Gerador de QR Code**.

## Decisão

Nova categoria `utilitarios` (`tools.ts`) com essas 5 ferramentas. Diferença arquitetural real em relação a **todas** as 24 ferramentas anteriores do projeto: nenhuma delas chama o backend. Todo o trabalho roda no navegador do usuário:

- **Validador de CPF/CNPJ** (`utils/cpfCnpj.ts`): algoritmo de dígito verificador (módulo 11) implementado à mão — é curto, bem definido, sem ambiguidade, não precisa de biblioteca.
- **Número por extenso** (`utils/normalizeNumberInput.ts` + `NumberToWordsForm`): usa a biblioteca `extenso` (MIT, zero dependências, tipos TS nativos) — a regra de concordância de género/escala em português tem irregularidade suficiente (cento/cem, mil/um mil, plural de "real"/"reais" etc.) pra não valer reimplementar à mão com confiança.
- **Validador de e-mail** (`utils/emailFormat.ts`): valida só o **formato** (regex pragmática, mesmo padrão do `<input type="email">` nativo dos navegadores) — checar se a caixa postal existe de verdade exigiria handshake SMTP ou consulta de registro MX, bem mais invasivo do que uma ferramenta desse tipo promete.
- **Gerador de código de barras** (`utils/generateBarcodeDataUrl.ts`, biblioteca `jsbarcode`) e **Gerador de QR Code** (`utils/generateQrCodeDataUrl.ts`, biblioteca `qrcode`): desenham num `<canvas>` fora da tela e devolvem um PNG como data URL, baixável via novo `utils/downloadDataUrl.ts` (mesma ideia de `downloadBlob.ts`, mas sem precisar converter Blob primeiro).

## Motivo

- **Nada aqui precisa de servidor** — são operações de CPU leves (validação, geração de imagem pequena) que qualquer navegador moderno faz em milissegundos. Mandar esses dados pro backend só pra rodar a mesma conta e devolver o resultado seria um round-trip de rede sem propósito — contra SKILL.md §62 (não fazer over-engineering) e o espírito de `docs/PRIVACY.md` (não coletar mais dado do que o necessário).
- **Privacidade concreta, não só arquitetural**: um CPF ou e-mail digitado nesses formulários **nunca sai do navegador do usuário** — nem toca o backend, nem aparece no `RequestLoggerMiddleware`, nem em log nenhum. Cada formulário deixa isso explícito na própria tela ("nenhum número é enviado para nossos servidores"), não só como nota técnica escondida.
- **Sem custo de infraestrutura**: nenhuma fila BullMQ, nenhum endpoint novo, nenhuma variável de ambiente — o oposto do padrão pesado (ADR-019/020) usado por PDF/áudio/vídeo, que existe porque aquelas operações são genuinamente CPU-intensivas (ffmpeg, whisper.cpp, Ghostscript). Essas 5 não são.

### `canvas` como devDependency nova (só para testes)

`jsdom` (ambiente de teste do Vitest) não implementa renderização real de `<canvas>` — `getContext('2d')` volta `null` sem o pacote nativo `canvas` instalado. Testado: sem ele, `generateBarcodeDataUrl`/`generateQrCodeDataUrl` **lançam exceção** em teste (`Cannot read properties of null`), silenciosamente mascarando qualquer teste que dependesse de imagem real gerada. Instalado como `devDependency` — usa binário pré-compilado disponível pra essa plataforma (instalação rápida, sem compilar da fonte), mesmo padrão de rigor já usado no projeto (testar contra o real, não confiar só em mock) aplicado aqui a canvas em vez de servidor/binário externo.

## Consequências

- **Bundle do frontend cresce**: 486KB → 601KB brutos (139KB → 167KB gzip) com as 3 bibliotecas novas (`jsbarcode`, `qrcode`, `extenso`). Ainda dentro de uma faixa perfeitamente aceitável de carregamento (167KB gzip é pequeno pra um app desse tamanho); Vite emite um aviso de chunk grande (>500KB bruto) — não vale fazer code-splitting ainda por causa disso (over-engineering pra um ganho que ninguém sentiria na prática), mas é o tipo de coisa a reavaliar se as próximas fases (principalmente "Gerador de pessoas", que provavelmente usa `@faker-js/faker`, historicamente uma biblioteca grande) empurrarem o bundle bem mais.
- **Primeira vez que o projeto tem ferramentas sem endpoint de API correspondente** — `docs/API.md` não precisa de entrada nova pra essas 5 (não existe requisição HTTP nenhuma pra documentar).
- Os outros 3 grupos (APIs públicas brasileiras; conversor de moedas + localizador de IP; gerador de pessoas) ficam para ADRs separados, já que cada um envolve decisões próprias (qual provedor de API externo usar, biblioteca de dados fictícios etc.).
