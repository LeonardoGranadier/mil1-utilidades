import { useState } from 'react';
import { FileDropZone } from '../../components/FileDropZone';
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

export function RemoveBackgroundForm() {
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
      setState({ phase: 'error', message: error instanceof Error ? error.message : 'Erro desconhecido' });
    }
  }

  const isBusy = state.phase === 'loading';

  return (
    <section className="remove-background-form">
      <h3>Remover fundo de imagem</h3>

      <form onSubmit={handleSubmit}>
        <FileDropZone
          id="remove-background-file"
          srLabel="Imagem"
          accept="image/jpeg,image/png,image/webp"
          disabled={isBusy}
          selectedLabel={file?.name}
          onChange={handleFileChange}
        />

        <button type="submit" disabled={!file || isBusy}>
          {isBusy ? 'Processando…' : 'Remover fundo'}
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
                Baixando o modelo (só na primeira vez) — {formatMb(state.progress.loaded)}MB de{' '}
                {formatMb(state.progress.total)}MB
              </p>
            </>
          ) : (
            <p>Preparando…</p>
          )}
        </div>
      )}

      {state.phase === 'error' && <p className="error">{state.message}</p>}

      {state.phase === 'result' && (
        <div className="result">
          <div className="comparison">
            {originalUrl && (
              <div>
                <p className="comparison-label">Original</p>
                <img src={originalUrl} alt="Imagem original" />
              </div>
            )}
            <div>
              <p className="comparison-label">Sem fundo</p>
              <div className="transparency-preview">
                <img src={state.previewUrl} alt="Imagem com o fundo removido" />
              </div>
            </div>
          </div>
          <button type="button" onClick={() => downloadBlob(state.blob, 'sem-fundo.png')}>
            Baixar PNG
          </button>
        </div>
      )}

      <p className="hint">
        Processado inteiro no seu navegador — a imagem nunca é enviada para nossos servidores. Funciona melhor em
        fotos de pessoas/retratos; pode não recortar bem objetos genéricos.
      </p>
    </section>
  );
}
