# ADR-043 — `ShareButton` padronizado (compartilhar/copiar)

**Status:** aceito

## Contexto

Último item de peso do `SKILL.md` §107.2 — "botão de compartilhar padronizado", inspirado pela seção de compartilhamento de um prompt externo (GPT). Diferente dos outros itens desta série (ADR-041/042), este não é uma ferramenta nova: é um retrofit — ~21 ferramentas já existentes duplicavam a mesma lógica de "Copiar" (estado `copied`, `handleCopy`, botão "Copiado!"/"Copiar"), byte a byte idêntica em 10 delas. Tratado como sua própria rodada (com ADR e testes completos), a pedido explícito do usuário — diferente dos itens anteriores, que eram ferramentas isoladas, este mexe em muitos arquivos já em produção.

## Decisão

Novo componente `frontend/src/components/ShareButton.tsx`, substituindo o `handleCopy`/`copied` duplicado em 21 ferramentas:

- Usa a **Web Share API nativa** (`navigator.share`) quando o navegador suporta — abre o share sheet do próprio sistema (melhor em celular: WhatsApp, e-mail, etc. direto, sem copiar/colar).
- Cai pra **copiar pra área de transferência** quando não suporta — a maioria dos navegadores desktop hoje, e o próprio ambiente de teste (`jsdom` não implementa `navigator.share`, confirmado testando).
- Um só botão, rótulo muda sozinho: "Compartilhar" quando há suporte nativo, "Copiar"/"Copiado!" no fallback.
- `key={texto}` na instância de cada uso — força o React a remontar o componente quando o texto muda (nova geração/formatação), resetando o "Copiado!" sozinho, sem o componente pai precisar coordenar esse reset manualmente (era um `setCopied(false)` espalhado em cada handler de gerar/formatar antes).

## Escopo — o que ficou de fora, deliberadamente

- **`ColorPaletteGeneratorForm`/`ColorPaletteForm`** (paletas de cor): cada "swatch" de cor já é, ele mesmo, um botão de copiar aquela cor específica — um padrão de "vários alvos de cópia pequenos", fundamentalmente diferente de "compartilhar o resultado inteiro". Não fazem sentido como `ShareButton` sem perder a funcionalidade (copiar uma cor específica, não a paleta toda formatada de um jeito arbitrário).
- **Ferramentas com saída binária** (PDF, imagem, áudio, vídeo — download de arquivo, não texto): `ShareButton` só compartilha texto. Compartilhar arquivo via Web Share API (nível 2, `navigator.share({ files })`) tem suporte bem mais inconsistente entre navegadores e exigiria construir um `File` a partir do Blob — fora de escopo desta rodada; essas ferramentas continuam só com "Baixar".
- **Rótulos específicos perdidos** (ex.: "Copiar CSS" do Gerador de Gradiente, "Copiar tudo" do Gerador de Pessoas): viram o "Copiar" genérico — trade-off esperado de qualquer padronização; o texto de fato copiado continua correto e específico (ex.: `background: ...;` pro gradiente), só o rótulo do botão que uniformiza.

## Motivo

### Um componente, não dois (`CopyButton` + `ShareButton` separados)

A alternativa óbvia — manter "Copiar" e adicionar "Compartilhar" como um segundo botão ao lado — dobraria a contagem de botões em 21 ferramentas pra um ganho marginal (as duas ações fazem essencialmente a mesma coisa: "levar este texto pra outro lugar"). Um só botão que escolhe a melhor opção disponível é mais simples pro usuário e pro código.

### `key={texto}` em vez de coordenar reset manualmente

A versão anterior de cada ferramenta chamava `setCopied(false)` toda vez que um novo resultado era gerado, pra não mostrar "Copiado!" de um resultado antigo. Fazer isso de fora do componente (mantendo esse estado no componente pai) exigiria toda ferramenta continuar chamando algo parecido, anulando parte do ganho de padronizar. `key={texto}` resolve isso de graça: o React trata uma mudança de `key` como "componente diferente", desmonta e remonta do zero — o estado interno (`copied`) volta a `false` automaticamente, sem nenhuma ferramenta precisar saber que isso está acontecendo.

## Verificação

**Achado real de escrita do script de refatoração**: a primeira leva (10 ferramentas de Dev Tools, pattern idêntico) foi automatizada com um script Python de `find & replace`. O script tinha um bug sutil — `re.sub()` do Python processa `\n` na string de substituição como quebra de linha real, não como os dois caracteres literais `\`+`n` — que quebrou especificamente o Gerador de UUID (o único caso com `\n` dentro da expressão capturada, `uuids.join('\n')`), transformando o `\n` do código-fonte numa quebra de linha real no meio do JSX e gerando um erro de sintaxe ("Unterminated string"). Pego na hora pelo `tsc`/build, não em produção — corrigido manualmente nesse arquivo específico; as outras 10 ferramentas do script (sem `\n` na expressão) saíram corretas.

3 testes novos do `ShareButton` (sem suporte a `navigator.share` → copia; com suporte → chama a Web Share API; cancelamento do share sheet do sistema não quebra nada). Suíte completa do frontend: 146 arquivos/576 testes — nenhum teste das 21 ferramentas precisou de ajuste de comportamento (só um, `GeneratePersonForm.spec.tsx`, teve o nome do botão atualizado de "Copiar tudo" pro "Copiar" genérico, mudança de rótulo esperada e documentada acima). Build de produção sem regressão de tamanho (bundle principal na verdade caiu ligeiramente, ~0,1KB — remover a duplicação de código compensou o componente novo). Verificado num navegador real (Chromium via Playwright): `navigator.share` de fato não existe nesse ambiente (confirmado via `typeof navigator.share === 'function'` → `false`), então o fluxo de fallback foi o testado de ponta a ponta — clique em "Copiar" muda pra "Copiado!" corretamente.

## Consequências

- `SKILL.md` §107.2 fica só com "home page com 'populares' curado à mão" em aberto — mistura decisão de conteúdo/design com implementação, avaliar separadamente.
- Qualquer ferramenta nova de saída em texto deve usar `ShareButton` desde o início, em vez de reintroduzir o padrão `handleCopy`/`copied` que esta ADR removeu.
