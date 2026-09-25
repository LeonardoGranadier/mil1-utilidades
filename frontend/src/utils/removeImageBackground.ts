import { pipeline } from '@huggingface/transformers';

export interface RemoveBackgroundProgress {
  loaded: number;
  total: number;
  percent: number;
}

// `Xenova/modnet` (Apache-2.0, ~6,6MB no formato quantizado usado aqui) —
// escolhido depois de pesquisar a licença de várias opções: a lib mais
// pronta do mercado (`@imgly/background-removal`) é AGPLv3 (exige licença
// paga pra uso comercial), e o modelo mais preciso pra objetos genéricos
// (RMBG da BRIA) também exige licença comercial. MODNet + `@huggingface/
// transformers` são as duas peças 100% permissivas (Apache-2.0) — o
// trade-off aceito é que o MODNet foi treinado pra retrato/pessoas, não
// objetos genéricos (decisão confirmada com o usuário antes de implementar).
const MODEL_ID = 'Xenova/modnet';

type BackgroundRemovalSegmenter = Awaited<ReturnType<typeof pipeline<'background-removal'>>>;

let segmenterPromise: Promise<BackgroundRemovalSegmenter> | null = null;
// Callback do chamador *atual* — não fica presa ao primeiro componente que
// disparou o download do modelo, senão uma remontagem do componente
// enquanto o modelo ainda baixa perderia as atualizações de progresso.
let activeProgressHandler: ((progress: RemoveBackgroundProgress) => void) | null = null;

function getSegmenter(): Promise<BackgroundRemovalSegmenter> {
  segmenterPromise ??= pipeline('background-removal', MODEL_ID, {
    // `dtype: 'q8'` carrega `model_quantized.onnx` (~6,6MB) em vez do
    // `model.onnx` fp32 (~25,9MB, quase 4x maior) — confirmado testando de
    // verdade (o exemplo da documentação da lib usa fp32 sem mencionar essa
    // diferença de tamanho).
    dtype: 'q8',
    progress_callback: (info) => {
      if (info.status === 'progress_total') {
        activeProgressHandler?.({ loaded: info.loaded, total: info.total, percent: info.progress });
      }
    },
  });
  return segmenterPromise;
}

/** Remove o fundo de uma imagem inteiramente no navegador (modelo baixado
 * uma vez e cacheado pelo navegador nas próximas ferramentas usarem). Só
 * funciona bem em fotos de pessoas/retratos — não é um recorte genérico de
 * objeto (limitação do modelo MODNet, ver comentário acima). */
export async function removeImageBackground(
  file: File,
  onProgress?: (progress: RemoveBackgroundProgress) => void,
): Promise<Blob> {
  activeProgressHandler = onProgress ?? null;
  try {
    const segmenter = await getSegmenter();
    const output = await segmenter(file);
    // `RawImage.toBlob()` — não o `canvasToBlob` já usado no resto do site,
    // que espera um `HTMLCanvasElement`. Aqui `toCanvas()` devolve um
    // `OffscreenCanvas` (é o que `@huggingface/transformers` sempre usa em
    // navegador — ver `createCanvasFunction` da lib), que não tem `.toBlob`,
    // só `.convertToBlob()`; `RawImage.toBlob()` já cuida dessa diferença.
    // Confirmado testando de verdade: sem isso, dava "canvas.toBlob is not
    // a function" depois do modelo já ter processado a imagem com sucesso.
    return await output.toBlob('image/png');
  } finally {
    activeProgressHandler = null;
  }
}
