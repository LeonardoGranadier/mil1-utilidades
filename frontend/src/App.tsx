import { useEffect, useState } from 'react';
import { ConvertAudioForm } from './features/audio/ConvertAudioForm';
import { TranscribeAudioForm } from './features/audio/TranscribeAudioForm';
import { OcrForm } from './features/images/OcrForm';
import { LinkShortenerForm } from './features/links/LinkShortenerForm';
import { ImageToPdfForm } from './features/pdf/ImageToPdfForm';
import { PdfCompressForm } from './features/pdf/PdfCompressForm';
import { PdfMergeForm } from './features/pdf/PdfMergeForm';
import { PdfSelectPagesForm } from './features/pdf/PdfSelectPagesForm';
import { PdfSplitForm } from './features/pdf/PdfSplitForm';
import { PdfToImageForm } from './features/pdf/PdfToImageForm';
import { ConvertVideoForm } from './features/video/ConvertVideoForm';
import { ExtractAudioForm } from './features/video/ExtractAudioForm';
import { getHealth } from './services/health';
import './App.css';

type ApiState = { phase: 'loading' } | { phase: 'ok' } | { phase: 'error' };

const CATEGORIES = [
  { id: 'links', label: 'Links' },
  { id: 'imagens', label: 'Imagens' },
  { id: 'pdf', label: 'PDF' },
  { id: 'audio-video', label: 'Áudio e vídeo' },
] as const;

function App() {
  const [apiState, setApiState] = useState<ApiState>({ phase: 'loading' });

  useEffect(() => {
    getHealth()
      .then(() => setApiState({ phase: 'ok' }))
      .catch(() => setApiState({ phase: 'error' }));
  }, []);

  return (
    <main className="page">
      <header>
        <h1>Mil1 Utilidades</h1>
        <p className={`api-status api-status--${apiState.phase}`}>
          {apiState.phase === 'loading' && 'Conectando à API…'}
          {apiState.phase === 'ok' && 'API online'}
          {apiState.phase === 'error' && 'API indisponível'}
        </p>
      </header>

      <nav className="tool-nav" aria-label="Categorias de ferramentas">
        {CATEGORIES.map((category) => (
          <a key={category.id} href={`#${category.id}`}>
            {category.label}
          </a>
        ))}
      </nav>

      <section className="tool-group" id="links">
        <h2>Links</h2>
        <LinkShortenerForm />
      </section>

      <section className="tool-group" id="imagens">
        <h2>Imagens</h2>
        <OcrForm />
      </section>

      <section className="tool-group" id="pdf">
        <h2>PDF</h2>
        <PdfMergeForm />
        <PdfSelectPagesForm />
        <PdfSplitForm />
        <ImageToPdfForm />
        <PdfToImageForm />
        <PdfCompressForm />
      </section>

      <section className="tool-group" id="audio-video">
        <h2>Áudio e vídeo</h2>
        <ExtractAudioForm />
        <ConvertVideoForm />
        <ConvertAudioForm />
        <TranscribeAudioForm />
      </section>

      <footer className="page-footer">
        <a href="https://github.com/LeonardoGranadier/mil1-utilidades/blob/main/LICENSE" target="_blank" rel="noreferrer">
          Licença
        </a>
        <a href="https://github.com/LeonardoGranadier/mil1-utilidades/blob/main/docs/PRIVACY.md" target="_blank" rel="noreferrer">
          Privacidade
        </a>
        <a href="https://github.com/LeonardoGranadier/mil1-utilidades/blob/main/docs/TERMS.md" target="_blank" rel="noreferrer">
          Termos de uso
        </a>
        <a href="https://github.com/LeonardoGranadier/mil1-utilidades" target="_blank" rel="noreferrer">
          Código-fonte
        </a>
      </footer>
    </main>
  );
}

export default App;
