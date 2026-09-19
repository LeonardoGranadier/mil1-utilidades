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

      <LinkShortenerForm />
      <OcrForm />
      <PdfMergeForm />
      <PdfSelectPagesForm />
      <PdfSplitForm />
      <ImageToPdfForm />
      <PdfToImageForm />
      <PdfCompressForm />
      <ExtractAudioForm />
      <ConvertVideoForm />
      <ConvertAudioForm />
      <TranscribeAudioForm />
    </main>
  );
}

export default App;
