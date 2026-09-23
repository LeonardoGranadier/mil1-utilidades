# ADR-037 — 5 geradores extras em "Utilitários", 100% client-side

**Status:** aceito

## Contexto

Quarto item extraído da triagem de um prompt externo (GPT) que o usuário trouxe para avaliação (`SKILL.md` §106.1) — mesma origem dos ADR-034/035/036. Lista original de "Geradores": senha, QR Code, UUID, Lorem Ipsum, números aleatórios, nomes, usernames, hashtags, cores, gradientes, paletas, favicon, dados fictícios para testes. QR Code (ADR-028), UUID (ADR-034) e dados fictícios/nomes (Gerador de Pessoas, ADR-031) já existiam — esta ADR cobre o restante, com alguns cortes deliberados (ver Motivo).

## Decisão

5 ferramentas novas, dentro da categoria **"Utilitários"** (não uma categoria própria — ver Motivo), no grupo "Geradores" já existente:

- **Gerador de senha** (`gerador-senha`): comprimento (4-128) e categorias de caractere (minúsculas/maiúsculas/números/símbolos) selecionáveis, garantindo pelo menos 1 caractere de cada categoria marcada.
- **Gerador de Lorem Ipsum** (`lorem-ipsum`): palavras, frases ou parágrafos, 1 a 200 unidades.
- **Gerador de números aleatórios** (`numeros-aleatorios`): intervalo min/max, quantidade, com ou sem repetição, casas decimais.
- **Gerador de paleta de cores** (`paleta-de-cores-gerador`): esquemas de harmonia (aleatória, complementar, análoga, tríade, monocromática) a partir de um matiz base.
- **Gerador de gradiente CSS** (`gradiente-css`): linear ou radial, 2-6 cores, com preview visual e CSS pronto pra copiar.

## Motivo

### Vai para "Utilitários", não uma categoria nova

Diferente das 3 levas anteriores (Dev Tools, Matemática e Finanças, Produtividade — cada uma um domínio genuinamente novo), "geradores" já é um conceito existente dentro de "Utilitários" (que já tinha número por extenso, código de barras e QR Code no grupo "Geradores"). Criar uma 9ª categoria só pra isso fragmentaria a navegação sem necessidade — essas 5 ferramentas entram no grupo que já existe.

### Gerador de senha usa `crypto.getRandomValues`, não `Math.random`

Único gerador desta leva onde a qualidade do sorteio importa de verdade: `Math.random()` não é seguro (PRNG previsível, documentado no próprio MDN como impróprio pra criptografia) — usar isso numa senha seria uma falha de segurança real, não só teórica. O gerador de números aleatórios (para sorteio/jogo, não senha) usa `Math.random()` normalmente, sem essa exigência.

### Cortes da lista original: nomes de usuário, hashtags e favicon ficam de fora

- **Nomes de usuário**: sobreporia o Gerador de Pessoas (ADR-031), que já gera nome/e-mail/CPF/endereço fictícios coerentes entre si — um gerador de "username" solto (combinação aleatória de palavra+número) teria qualidade pior que compor a partir de um nome já gerado, e a ferramenta existente já cobre a necessidade prática.
- **Hashtags**: geração de hashtag "de verdade" (relevante pra um tema) depende de dados de tendência ou IA — sem isso, a única opção honesta seria "remover espaços e symbols de um texto", que não é uma ferramenta com valor real. Cai na mesma régua do §38 (SKILL.md): não entregar uma funcionalidade que só parece funcionar.
- **Favicon**: geração de `.ico`/múltiplos tamanhos de PNG a partir de uma imagem é uma ferramenta legítima, mas pertence à categoria "Imagens" (é edição/conversão de imagem, não um "gerador" no sentido desta leva) — fica registrado como candidato futuro lá, não aqui.

### Paleta de cores gerada ≠ paleta de cores extraída

O site já tem "Paleta de cores" em Imagens (ADR-032) — extrai as cores predominantes de uma imagem enviada. A ferramenta desta ADR é o oposto: gera cores novas a partir de teoria de cores (roda de matizes), sem nenhuma imagem de entrada. Nomes diferentes na UI ("Paleta de cores" vs. "Gerador de paleta de cores") e ids diferentes (`paleta-de-cores` vs. `paleta-de-cores-gerador`) evitam confusão.

## Verificação

37 testes de lógica pura (`utils/*.spec.ts`) + 17 de componente. `colorPaletteGenerator.ts` reaproveita as conversões HSL↔RGB já escritas (e já testadas) em `colorConverter.ts` (ADR-034) — exportadas de lá em vez de duplicadas. Suíte completa do frontend: 114 arquivos/421 testes, `tsc`/lint/build de produção limpos. Bundle principal cresce ~4,3KB gzip pras 5 ferramentas juntas.

**Achado real escrevendo o teste de clipboard**: `userEvent.setup()` define seu próprio stub de `navigator.clipboard`, que sobrescreve qualquer stub definido antes dele — corrigido definindo o stub de `writeText` **depois** de `userEvent.setup()` (`Object.defineProperty`, não `Object.assign`, já que `navigator.clipboard` só tem getter). Mesmo padrão já usado em `ColorPaletteForm.spec.tsx` (ADR-032), replicado aqui.

**Mesma limitação das ADRs anteriores desta série**: sem acesso à extensão do Chrome nesta sessão — verificação via testes de componente com render real, não inspeção visual num navegador de verdade.

## Consequências

- `docs/API.md` não ganha entrada nova — todas sem backend.
- `SKILL.md` §106.1: geradores adicionais considerados implementados (com os cortes documentados acima). Restam: busca global de ferramentas, favoritos/histórico local, PWA.
