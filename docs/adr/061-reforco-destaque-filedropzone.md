# ADR-061 — Reforço do destaque na área de upload

**Status:** aceito

## Contexto

Usuário achou o resultado do ADR-060 fraco demais: "parece que não mudou muita coisa". A versão anterior só trocava a cor da borda tracejada (2px, fina) — tecnicamente correto, mas pouco perceptível à primeira vista, principalmente porque o fundo continuava branco puro e só mudava (levemente) durante o gesto de arrastar um arquivo, não no estado normal (o que a maioria das pessoas vê).

## Decisão

Reforçado o mesmo destaque, sem mudar a abordagem (ainda variáveis CSS lidas pelo `FileDropZone` compartilhado, ADR-060):

- **Fundo colorido permanente** (não só ao arrastar): `background: var(--file-drop-tint)` sempre ativo, mais intenso ao arrastar (`--file-drop-tint-strong`, o dobro da opacidade).
- **Brilho** (`box-shadow`) usando a mesma cor.
- **Selo circular colorido atrás do ícone** (📁) — mesmo padrão "chip"/badge já usado nos cards da home/Investidor (ADR-053/055), em vez do ícone flutuando sozinho.
- Nova variável `--file-drop-tint-strong` adicionada às 32 ferramentas (script que localiza a linha `--file-drop-tint` já criada no ADR-060 e insere a nova ao lado — não duplica o bloco inteiro).
- Botão "Escolher um arquivo" mantido roxo (`var(--accent)`) de propósito — mudar sua cor quebraria a consistência com todos os outros botões de ação do site (Calcular, Consultar, Gerar etc., todos roxos); o destaque de categoria continua restrito a fundo/borda/selo, nunca no botão principal.

## Motivo

O ADR-060 já tinha a arquitetura certa (variáveis CSS, zero mudança de `.tsx`) — só a intensidade visual estava fraca. Em vez de reconsiderar a abordagem, bastou aumentar o peso visual dos mesmos elementos (fundo sempre visível em vez de só no hover/drag, + selo no ícone) — mesmo aprendizado dos ajustes de "Ferramentas populares" (ADR-053), onde a primeira tentativa de destaque também foi considerada "simples" antes de a versão final (fundo cheio, não só um detalhe) ser aprovada.

## Verificação

Nenhum teste quebrou (mudança de CSS, mesmas variáveis, só valores/uso novos). `tsc`/lint limpos. Verificado num navegador real: mesma ferramenta do print original do usuário (Marca d'água, PDF) com fundo pêssego translúcido bem visível e selo laranja atrás do ícone; Redimensionar imagem (rosa) e Converter vídeo (azul) confirmando a cor certa; estado de arrastar com o fundo perceptivelmente mais intenso que o estado de repouso.

## Consequências

- Nenhuma mudança estrutural — só reforço visual das mesmas variáveis já em uso desde o ADR-060.
- Uma ferramenta nova com `<FileDropZone>` agora precisa definir 3 variáveis (`--file-drop-accent`, `--file-drop-tint`, `--file-drop-tint-strong`), não mais 2 — todas com fallback seguro se esquecida.
