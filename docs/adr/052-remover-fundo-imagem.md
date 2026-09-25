# ADR-052 — Remover fundo de imagem (MODNet, 100% client-side)

**Status:** aceito

## Contexto

Item registrado em `SKILL.md` §107.3 como "exige pesquisa de viabilidade técnica antes de classificar" — não avaliado até agora. Pesquisado antes de escrever qualquer código, não assumido.

## Decisão

**Pesquisa de licença (feita antes de escolher a lib)**: a opção mais pronta do mercado, `@imgly/background-removal`, é licenciada em **AGPLv3** — pra um serviço rodando publicamente, isso obriga a disponibilizar o código-fonte completo ou pagar uma licença comercial à img.ly. O modelo mais preciso pra objetos genéricos (RMBG-1.4/2.0, da BRIA) também exige licença comercial paga pra uso não-pessoal. Descartados os dois. Confirmado com o usuário (`AskUserQuestion`) seguir com a alternativa 100% permissiva: **`@huggingface/transformers`** (Apache-2.0, o antigo `transformers.js`) rodando o modelo **MODNet** (Apache-2.0) — trade-off aceito: MODNet foi treinado pra retrato/pessoas, não recorta bem objeto genérico (BiRefNet, MIT, seria mais genérico, mas não avaliado o tamanho do modelo — fica de fora desta rodada).

**Implementação**: `pipeline('background-removal', 'Xenova/modnet', { dtype: 'q8' })` — pipeline dedicada da própria lib que já devolve a imagem com o canal alfa aplicado (não precisei implementar a máscara manualmente). Roda 100% no navegador: a imagem do usuário nunca sai do cliente. Nova ferramenta em Imagens (grupo "Editar"), lazy-loaded (`React.lazy()`, mesmo padrão do ADR-041) — a dependência sozinha já pesa ~156KB gzip, muito acima do que qualquer outra ferramenta simples do catálogo justifica no bundle principal.

## Motivo

### `dtype: 'fp32'` (copiado do exemplo da documentação) baixa um modelo 4x maior que o necessário

Achado real, testado antes de fechar a implementação: o exemplo oficial da lib usa `{ dtype: 'fp32' }`, que carrega `model.onnx` (25,9MB). O default do próprio device WASM já é `q8` (`model_quantized.onnx`, 6,6MB) — só não copiar o `dtype` do exemplo já teria dado o resultado certo, mas setado explicitamente (`dtype: 'q8'`) pra deixar a intenção clara pro próximo a mexer aqui. Confirmado via `curl` direto nos arquivos do Hugging Face antes de decidir, não assumido pela documentação.

### `OffscreenCanvas` não tem `.toBlob()` — achado só testando de ponta a ponta num navegador real

A lib sempre usa `OffscreenCanvas` (não `HTMLCanvasElement`) no navegador (`createCanvasFunction`, código-fonte da lib). `output.toCanvas()` devolve esse `OffscreenCanvas`, que não tem `.toBlob()` — só `.convertToBlob()`, assíncrono e com nome diferente. Ligar isso ao `canvasToBlob` já usado no resto do site (escrito pra `HTMLCanvasElement`) resultava em `"canvas.toBlob is not a function"`, mas só depois do modelo já ter baixado e processado a imagem com sucesso — só apareceu testando com Playwright de verdade, mockar a lib no teste automatizado não teria pego isso. Corrigido usando `RawImage.toBlob('image/png')`, método próprio da lib que já lida com essa diferença.

### Chunk lazy de ~156KB gzip precisava do mesmo tratamento de precache do ADR-046

Achado real: sem ajustar `vite.config.ts`, o service worker (Workbox) baixaria esse chunk sozinho, em segundo plano, pra **todo mundo** que visita o site — o mesmo problema que o ADR-046 já tinha resolvido pra `GeneratePersonForm`/`SqlFormatterForm`. Adicionado `RemoveBackgroundForm-*.js` em `globIgnores` + `runtimeCaching` (cacheado só sob demanda, na primeira vez que alguém realmente abre a ferramenta). Confirmado via build real: `precache` voltou de 1970,61 KiB pra 1440,73 KiB (praticamente igual ao baseline de antes desta ferramenta).

### Modelo baixado do Hugging Face em tempo de execução — única ferramenta do site que faz isso

Diferente de toda outra ferramenta "roda no navegador" do site (que fazem zero chamada de rede), esta baixa o modelo (~6,6MB) de `huggingface.co`/CDN na primeira vez que alguém usa. Não envia a imagem do usuário a lugar nenhum — é um download de dados públicos, não um upload — mas é uma dependência de rede nova o bastante pra merecer disclosure explícito, adicionado ao `docs/PRIVACY.md`.

### Binário WASM do onnxruntime-web (~26,8MB) já fica fora do precache por padrão

Não bate nenhuma extensão do `globPatterns` (`js,css,html,png,svg,ico,webp`), então nunca é precacheado — nem por engano. Decisão deliberada de **não** adicionar cache de runtime pra ele nem pro modelo ONNX (cross-origin, complexidade adicional pra uma ferramenta só): o cache HTTP normal do navegador já cobre visitas repetidas dentro da mesma sessão de navegação.

## Verificação

3 testes novos em `utils/removeImageBackground.spec.ts` (pipeline chamada com o modelo/dtype certos e convertendo pro blob PNG via `RawImage.toBlob`; eventos `progress_total` repassados pro callback de progresso, outros status ignorados; modelo carregado só uma vez em chamadas repetidas) + 4 em `RemoveBackgroundForm.spec.tsx` (resultado com download, barra de progresso durante o carregamento do modelo, erro amigável de processamento, validação de arquivo antes de carregar o modelo). Suíte completa do frontend: 162 arquivos, 634 testes. `tsc`/lint limpos. Build de produção confirma o code-splitting (chunk de ~156KB gzip fora do bundle principal) e o precache correto (exclusão do novo chunk). **Testado de ponta a ponta contra a API real do Hugging Face, num navegador real (Playwright)**: com uma imagem qualquer (logo do site, sem pessoa) o modelo corretamente identificou "nada de retrato" e removeu quase tudo — confirma na prática a limitação documentada; com uma foto de retrato de verdade, o recorte ficou preciso, inclusive nos fios de cabelo.

## Consequências

- Dependências novas: `@huggingface/transformers` (Apache-2.0).
- `docs/PRIVACY.md` ganha uma seção explicando o download do modelo — única ferramenta do site com essa característica.
- `vite.config.ts` (PWA): `RemoveBackgroundForm-*.js` some do precache automático, mesmo tratamento das outras 2 ferramentas desproporcionais já excluídas.
- `SKILL.md` §107.3 perde este item (resolvido); PDF → Word continua como único item pendente de pesquisa de viabilidade.
- Fica registrado como limitação conhecida, não um bug: a ferramenta não recorta bem objetos genéricos (só pessoas/retratos) — decisão consciente de usar a alternativa permissiva em vez da mais precisa mas paga.
