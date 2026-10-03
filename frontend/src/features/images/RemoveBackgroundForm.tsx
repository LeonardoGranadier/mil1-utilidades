import { useState } from 'react';
import { FileDropZone } from '../../components/FileDropZone';
import { useLanguage } from '../../context/useLanguage';
import { downloadBlob } from '../../utils/downloadBlob';
import { loadImageFile } from '../../utils/loadImageFile';
import { removeImageBackground, type RemoveBackgroundProgress } from '../../utils/removeImageBackground';
import './RemoveBackgroundForm.css';

type FormState =
  | { phase: 'idle' }
  | { phase: 'loading'; progress: RemoveBackgroundProgress | null }
  | { phase: 'result'; blob: Blob; previewUrl: string }
  | { phase: 'error'; message: string };

function formatMb(bytes: number): string {
  return (bytes / (1024 * 1024)).toFixed(1);
}

// Texto de dentro do formulário (ADR-069, rodada da categoria Imagens) —
// mesmo padrão do piloto de Links (ADR-068): dicionário co-locado. Mensagens
// de erro lançadas pelos utils de imagem (ex.: "Não foi possível processar
// essa imagem.") continuam em PT — ver ADR-069, "Fora de escopo".
const TEXT = {
  pt: {
    heading: 'Remover fundo de imagem',
    fileLabel: 'Imagem',
    submitting: 'Processando…',
    submit: 'Remover fundo',
    downloadingModel: 'Baixando o modelo (só na primeira vez)',
    of: 'de',
    preparing: 'Preparando…',
    original: 'Original',
    originalAlt: 'Imagem original',
    noBackground: 'Sem fundo',
    resultAlt: 'Imagem com o fundo removido',
    download: 'Baixar PNG',
    fileName: 'sem-fundo.png',
    hint: 'Processado inteiro no seu navegador — a imagem nunca é enviada para nossos servidores. Funciona melhor em fotos de pessoas/retratos; pode não recortar bem objetos genéricos.',
    unknownError: 'Erro desconhecido',
  },
  en: {
    heading: 'Remove image background',
    fileLabel: 'Image',
    submitting: 'Processing…',
    submit: 'Remove background',
    downloadingModel: 'Downloading the model (first time only)',
    of: 'of',
    preparing: 'Preparing…',
    original: 'Original',
    originalAlt: 'Original image',
    noBackground: 'No background',
    resultAlt: 'Image with the background removed',
    download: 'Download PNG',
    fileName: 'no-background.png',
    hint: 'Processed entirely in your browser — the image is never sent to our servers. Works best on photos of people/portraits; may not cut out generic objects well.',
    unknownError: 'Unknown error',
  },
};

export function RemoveBackgroundForm() {
  const { language } = useLanguage();
  const t = TEXT[language];
  const [file, setFile] = useState<File | null>(null);
  const [originalUrl, setOriginalUrl] = useState<string | null>(null);
  const [state, setState] = useState<FormState>({ phase: 'idle' });

  async function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const selected = event.target.files?.[0] ?? null;
    setFile(selected);
    setState({ phase: 'idle' });
    if (originalUrl) URL.revokeObjectURL(originalUrl);
    setOriginalUrl(selected ? URL.createObjectURL(selected) : null);
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!file) return;

    if (state.phase === 'result') {
      URL.revokeObjectURL(state.previewUrl);
    }
    setState({ phase: 'loading', progress: null });

    try {
      // Garante que o arquivo é mesmo uma imagem válida antes de carregar o
      // modelo — mesma checagem que os outros editores de imagem fazem via
      // `loadImageFile`, evita gastar o download do modelo com lixo.
      await loadImageFile(file);
      const blob = await removeImageBackground(file, (progress) => setState({ phase: 'loading', progress }));
      setState({ phase: 'result', blob, previewUrl: URL.createObjectURL(blob) });
    } catch (error) {
      setState({ phase: 'error', message: error instanceof Error ? error.message : t.unknownError });
    }
  }

  const isBusy = state.phase === 'loading';

  return (
    <section className="remove-background-form">
      <h3>{t.heading}</h3>

      <form onSubmit={handleSubmit}>
        <FileDropZone
          id="remove-background-file"
          srLabel={t.fileLabel}
          accept="image/jpeg,image/png,image/webp"
          disabled={isBusy}
          selectedLabel={file?.name}
          onChange={handleFileChange}
        />

        <button type="submit" disabled={!file || isBusy}>
          {isBusy ? t.submitting : t.submit}
        </button>
      </form>

      {state.phase === 'loading' && (
        <div className="progress">
          {state.progress ? (
            <>
              <div className="progress-bar">
                <div className="progress-bar-fill" style={{ width: `${state.progress.percent}%` }} />
              </div>
              <p>
                {t.downloadingModel} — {formatMb(state.progress.loaded)}MB {t.of}{' '}
                {formatMb(state.progress.total)}MB
              </p>
            </>
          ) : (
            <p>{t.preparing}</p>
          )}
        </div>
      )}

      {state.phase === 'error' && <p className="error">{state.message}</p>}

      {state.phase === 'result' && (
        <div className="result">
          <div className="comparison">
            {originalUrl && (
              <div>
                <p className="comparison-label">{t.original}</p>
                <img src={originalUrl} alt={t.originalAlt} />
              </div>
            )}
            <div>
              <p className="comparison-label">{t.noBackground}</p>
              <div className="transparency-preview">
                <img src={state.previewUrl} alt={t.resultAlt} />
              </div>
            </div>
          </div>
          <button type="button" onClick={() => downloadBlob(state.blob, t.fileName)}>
            {t.download}
          </button>
        </div>
      )}

      <p className="hint">{t.hint}</p>
    </section>
  );
}
