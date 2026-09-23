# ADR-031 — Quarta e última leva de "Utilitários": Gerador de Pessoas, e carregamento sob demanda

**Status:** aceito

## Contexto

Última das 4 levas dos ADR-028/029/030 — **Gerador de Pessoas**: dados fictícios (nome, CPF, e-mail, telefone, endereço) pra preencher formulário de teste, não dados de gente real.

## Decisão

- `@faker-js/faker` (locale `pt_BR`) gera nome/e-mail/telefone/endereço; o **CPF reaproveita o gerador de dígito verificador já existente** em `utils/cpfCnpj.ts` (`generateFakeCpf()`, novo) em vez do gerador de documento do próprio faker — o do faker não segue o algoritmo brasileiro de verdade (só gera uma sequência de 11 dígitos aleatórios, sem dígito verificador válido).
- Ferramenta continua 100% local (mesmo princípio do ADR-028) — nada sai do navegador, nem os dados fictícios.
- **Carregada sob demanda** (`React.lazy()`), diferente das outras 30 ferramentas do site (todas com import estático, direto no bundle principal).

## Motivo

### Achado real medindo o bundle antes de aceitar a dependência

`import { faker } from '@faker-js/faker/locale/pt_BR'` — mesmo sendo um import específico de locale (o pacote tem um export map `./locale/*` pensado pra isso, ver `package.json` do faker) — ainda assim inflou o bundle de **172KB para 339KB gzip** (quase o dobro). Investigado antes de aceitar como "é o preço de usar a biblioteca": o `pt_BR.js` em si tem só 20KB, mas ele importa o locale `en` (284KB) como *fallback* — faker compõe locales incompletos sobre uma base em inglês, e isso não dá pra evitar só escolhendo um import mais específico.

Como só uma ferramenta entre 31 usa essa dependência, **carregamento sob demanda** (`React.lazy()` + `<Suspense>` em `App.tsx`) resolve sem trade-off real: o bundle principal volta a ~172KB gzip (nenhuma mudança pras outras 30 ferramentas), e um chunk separado de ~166KB só baixa quando alguém abre especificamente "Gerador de pessoas" — confirmado com um build real (`dist/assets/GeneratePersonForm-*.js` separado do `index-*.js` principal) e testado num navegador de verdade navegando direto pra essa ferramenta (pior caso: sem vir de outra página que já teria pré-carregado o chunk).

Esta é a **primeira ferramenta do projeto com carregamento sob demanda** — as outras 30 continuam com import estático, sem necessidade (nenhuma tem uma dependência desproporcionalmente grande).

## Consequências

- **`react-router` não foi adicionado** — `React.lazy()` funciona sozinho com o roteamento por hash já existente (`tools.ts`/`App.tsx`), sem precisar de uma biblioteca de rotas só pra isso.
- Se uma ferramenta futura precisar de outra dependência grande (ex.: alguma biblioteca de processamento client-side pesada), o mesmo padrão (`lazy()` + entrada em `tools.ts`) já está estabelecido — não precisa reinventar.
- **`docs/API.md` não ganha entrada nova** — mesma nota do ADR-028, ferramenta sem endpoint de backend.
- **Fecha as 4 levas da grade de 12 ferramentas** que o usuário pediu a partir da referência inicial (`AskUserQuestion`, escolheu todos os 4 grupos). Categoria "Utilitários" termina com 12 ferramentas, em 5 grupos: Validadores, Geradores, Consultas, Câmbio e rede, Dados fictícios.
