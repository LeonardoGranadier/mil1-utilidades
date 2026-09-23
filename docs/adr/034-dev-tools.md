# ADR-034 — Categoria "Dev Tools", 10 ferramentas, 100% client-side

**Status:** aceito

## Contexto

Primeiro item extraído da triagem de um prompt externo (GPT) que o usuário trouxe para avaliação (`SKILL.md` §106). §106.1 já filtrava a lista original do prompt para o subconjunto viável sem dependência nova ou decisão de produto — esta ADR implementa esse subconjunto.

## Decisão

Categoria nova, "Dev Tools" (`dev-tools`), 10 ferramentas, todas 100% client-side, **sem nenhuma dependência nova** — só Web APIs nativas do navegador (`JSON`, `btoa`/`atob`, `encodeURIComponent`, `crypto.randomUUID`, `crypto.subtle`, `RegExp`, `Date`) e lógica escrita à mão (parser de CSV, conversão de espaço de cor RGB↔HSL):

- **Formatar/validar JSON** (`json-formatter`): formata (indentado) ou minifica; `JSON.parse` já serve de validação.
- **JSON ↔ CSV** (`json-csv`): array de objetos planos ↔ CSV com cabeçalho (união de chaves); parser de CSV próprio, com suporte a campo entre aspas (vírgula/quebra de linha/aspas escapadas dentro do campo).
- **Base64** (`base64`): codificar/decodificar, seguro para UTF-8 (via `TextEncoder`/`TextDecoder`, não só `btoa`/`atob`, que só cobrem Latin-1).
- **Codificar/decodificar URL** (`url-encode`): `encodeURIComponent`/`decodeURIComponent`.
- **Decodificador de JWT** (`jwt-decoder`): decodifica header/payload — **não verifica assinatura** (exigiria a chave, que não faz sentido numa ferramenta client-side); aviso explícito na UI.
- **Gerador de UUID** (`uuid-generator`): 1 a 100 UUIDs v4 via `crypto.randomUUID()`.
- **Gerador de hash** (`hash-generator`): SHA-1/256/384/512 via `crypto.subtle.digest` — **sem MD5** (não suportado pela Web Crypto, removida por ser criptograficamente quebrada; não reimplementado à mão).
- **Testador de regex** (`regex-tester`): lista toda ocorrência (índice + grupos de captura) de um padrão contra um texto.
- **Conversor de timestamp** (`timestamp-converter`): Unix (segundos/milissegundos) ↔ data legível, nos dois sentidos.
- **Conversor de cores** (`color-converter`): HEX/RGB/HSL, aceita qualquer um dos três como entrada e devolve os três.

Categoria ganha `groups` (mesmo campo do ADR-025) — "Dados", "Geradores", "Texto e tempo".

## Motivo

### Zero dependência nova, de propósito

Cada ferramenta foi escolhida especificamente por já ter uma Web API nativa (ou lógica simples o bastante para escrever à mão) que resolve o problema, seguindo o próprio alerta do prompt externo original contra instalar várias bibliotecas de uma vez (§106.3). O bundle principal cresceu ~6KB gzip (179,56KB → 185,86KB) para as 10 ferramentas juntas — nenhuma delas puxou pacote novo.

### JWT: decodificar, não validar

Verificar a assinatura de um JWT exige a chave secreta (HMAC) ou pública (RSA/EC) usada para assiná-lo — pedir isso numa ferramenta genérica client-side não faz sentido (o usuário não teria a chave à mão, ou estaria colando um segredo real num formulário público). A ferramenta deixa isso explícito: decodifica header/payload (informação, não prova de integridade) e avisa que o token pode ter sido adulterado.

### Hash: sem MD5

A Web Crypto API (`SubtleCrypto`) suporta SHA-1/256/384/512, mas não MD5 — removido das especificações por ser criptograficamente quebrado há anos. Reimplementar MD5 à mão só para completar a lista do prompt original não teria uso legítimo real (qualquer necessidade de MD5 hoje é compatibilidade com sistema legado, não segurança) e adicionaria superfície de bug sem benefício correspondente — decisão de não incluir.

### CSV: parser próprio em vez de biblioteca

Diferente de um formatador de código real (que precisaria de um parser de linguagem via biblioteca — adiado para uma leva futura, ver §106.1), CSV tem uma gramática pequena o bastante (campos separados por vírgula, aspas para escapar vírgula/quebra de linha/aspas literais) para escrever à mão com confiança, mesmo espírito do validador de CPF/CNPJ (dígito verificador) já existente no projeto.

## Verificação

**Bugs reais encontrados escrevendo os testes** (não só na lógica — o padrão de teste "digitar caractere por caractere" também escondia um problema real de UX):

1. `UuidGeneratorForm`: o campo de quantidade clampava o valor (1-100) a cada tecla digitada, inclusive durante um campo vazio temporário — na prática, apagar o campo para digitar um número novo forçava de volta para "1" no meio da digitação, corrompendo qualquer tentativa de reescrever o valor (ex.: apagar "1", digitar "5" resultava em "15", não "5"). Corrigido guardando o valor como texto livre enquanto o usuário digita, clampando só ao gerar ou ao sair do campo (`onBlur`) — o mesmo padrão que qualquer input numérico de verdade usa.
2. `userEvent.type()` (biblioteca de teste) interpreta `{` e `}` como sintaxe especial de tecla (ex.: `{enter}`) — digitar JSON de verdade caractere a caractere nos testes de `JsonFormatterForm`/`JsonCsvForm` silenciosamente não digitava nada. Corrigido usando `fireEvent.change` para conteúdo com chaves/colchetes (seta o valor direto, sem interpretar), consistente com a lição já registrada do ADR-anterior sobre `getByDisplayValue` normalizar espaço em branco (mesmo cuidado, causa raiz diferente).

41 testes de lógica pura (`utils/*.spec.ts`, sem mock — inclusive `crypto.subtle`/`crypto.randomUUID` reais no ambiente de teste, confirmados antes de escrever qualquer componente) + 30 testes de componente. Suíte completa do frontend: 75 arquivos/259 testes, `tsc`/lint/build de produção limpos.

**Limitação desta verificação**: a extensão do Chrome não estava conectada nesta sessão — não foi possível confirmar visualmente num navegador de verdade (diferente do padrão Playwright usado nas ADRs anteriores de UI). A confirmação veio de testes de componente com render real (React Testing Library) e interação simulada, não de inspeção visual.

## Consequências

- `docs/API.md` não ganha entrada nova — categoria inteira sem backend, mesma nota do ADR-028/031/032.
- `SKILL.md` §106.1 (Dev Tools) considerado implementado; demais itens da triagem (§106.1 restante, §106.2, §106.3) continuam como estavam.
