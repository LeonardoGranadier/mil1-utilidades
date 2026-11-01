import { useCallback, useEffect, useRef, useState } from 'react';
import { FileDropZone } from '../../components/FileDropZone';
import { useLanguage } from '../../context/useLanguage';
import { classifyQrContent, decodeQrFromFile, decodeQrFromVideo, loadJsQr, type QrContent } from '../../utils/decodeQrCode';
import './QrCodeReaderForm.css';

type FormState =
  | { phase: 'idle' }
  | { phase: 'loading' }
  | { phase: 'camera' }
  | { phase: 'result'; content: QrContent }
  | { phase: 'error'; message: string };

// Bilíngue desde o início (ADR-084) — mesmo padrão co-locado dos ADR-068/069.
const TEXT = {
  pt: {
    heading: 'Leitor de QR Code',
    fileLabel: 'Imagem com QR Code',
    pasteHint: 'Também dá para colar um print com Ctrl+V.',
    reading: 'Lendo…',
    startCamera: '📷 Ler com a câmera',
    stopCamera: 'Parar câmera',
    cameraAria: 'Imagem da câmera',
    cameraHint: 'Aponte a câmera para o QR Code.',
    notFound: 'Nenhum QR Code encontrado nessa imagem. Tente uma imagem mais nítida, com o código inteiro e a margem em volta.',
    cameraDenied: 'A permissão da câmera foi negada. Libere a câmera nas configurações do navegador ou envie uma imagem.',
    cameraMissing: 'Nenhuma câmera encontrada neste aparelho. Envie uma imagem.',
    cameraUnsupported: 'Este navegador não permite usar a câmera aqui. Envie uma imagem.',
    cameraError: 'Não foi possível abrir a câmera. Envie uma imagem.',
    unknownError: 'Erro desconhecido',
    linkFound: 'Link encontrado',
    site: 'Site',
    linkWarning:
      'Confira o site antes de abrir: golpes usam QR Codes com endereços parecidos com os verdadeiros. Na dúvida, não digite senhas nem dados de pagamento.',
    openLink: 'Abrir link',
    wifiFound: 'Rede Wi-Fi',
    network: 'Rede',
    password: 'Senha',
    security: 'Segurança',
    openNetwork: 'aberta (sem senha)',
    hiddenNetwork: 'rede oculta',
    textFound: 'Texto encontrado',
    copy: 'Copiar',
    copyPassword: 'Copiar senha',
    copied: 'Copiado!',
    hint: 'Lido inteiro no seu navegador — a imagem e o vídeo da câmera não são enviados para nossos servidores.',
  },
  en: {
    heading: 'QR code reader',
    fileLabel: 'Image with a QR code',
    pasteHint: 'You can also paste a screenshot with Ctrl+V.',
    reading: 'Reading…',
    startCamera: '📷 Scan with camera',
    stopCamera: 'Stop camera',
    cameraAria: 'Camera image',
    cameraHint: 'Point the camera at the QR code.',
    notFound: 'No QR code found in this image. Try a sharper image showing the whole code and the margin around it.',
    cameraDenied: 'Camera permission was denied. Allow the camera in your browser settings or upload an image.',
    cameraMissing: 'No camera found on this device. Upload an image.',
    cameraUnsupported: 'This browser does not allow using the camera here. Upload an image.',
    cameraError: 'Could not open the camera. Upload an image.',
    unknownError: 'Unknown error',
    linkFound: 'Link found',
    site: 'Site',
    linkWarning:
      'Check the site before opening it: scams use QR codes with addresses that look like real ones. When in doubt, do not enter passwords or payment details.',
    openLink: 'Open link',
    wifiFound: 'Wi-Fi network',
    network: 'Network',
    password: 'Password',
    security: 'Security',
    openNetwork: 'open (no password)',
    hiddenNetwork: 'hidden network',
    textFound: 'Text found',
    copy: 'Copy',
    copyPassword: 'Copy password',
    copied: 'Copied!',
    hint: 'Read entirely in your browser — the image and the camera video are not sent to our servers.',
  },
};

// Intervalo entre leituras da câmera — ~6 por segundo é rápido o bastante
// pra parecer instantâneo sem esquentar celular.
const CAMERA_SCAN_INTERVAL_MS = 160;

export function QrCodeReaderForm() {
  const { language } = useLanguage();
  const t = TEXT[language];
  const [state, setState] = useState<FormState>({ phase: 'idle' });
  const [fileName, setFileName] = useState<string | undefined>();
  const [copied, setCopied] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const timerRef = useRef<number | null>(null);
  // Cada pedido de câmera ganha um número. Se a pessoa enviar uma imagem ou
  // parar antes de o navegador responder (o pedido de permissão pode levar
  // segundos), o stream que chegar atrasado é descartado — senão a câmera
  // ligaria por cima do resultado da imagem.
  const cameraSessionRef = useRef(0);

  const stopCamera = useCallback(() => {
    cameraSessionRef.current += 1;
    if (timerRef.current !== null) window.clearInterval(timerRef.current);
    timerRef.current = null;
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
  }, []);

  // Sair da página com a câmera ligada não pode deixar a luz da câmera acesa.
  useEffect(() => stopCamera, [stopCamera]);

  function showResult(text: string) {
    setCopied(false);
    setState({ phase: 'result', content: classifyQrContent(text) });
  }

  const readFile = useCallback(
    async (file: Blob) => {
      stopCamera();
      setState({ phase: 'loading' });
      try {
        const text = await decodeQrFromFile(file);
        if (text === null) setState({ phase: 'error', message: t.notFound });
        else showResult(text);
      } catch (error) {
        setState({ phase: 'error', message: error instanceof Error ? error.message : t.unknownError });
      }
    },
    [stopCamera, t],
  );

  // Colar um print (Ctrl+V) em qualquer lugar da página enquanto o leitor
  // está aberto. Só reage a *imagens* coladas — colar texto num campo de
  // outra parte da página (ex.: a busca) continua normal.
  useEffect(() => {
    function onPaste(event: ClipboardEvent) {
      const item = Array.from(event.clipboardData?.items ?? []).find((entry) => entry.type.startsWith('image/'));
      const file = item?.getAsFile();
      if (!file) return;
      event.preventDefault();
      setFileName(undefined);
      void readFile(file);
    }
    document.addEventListener('paste', onPaste);
    return () => document.removeEventListener('paste', onPaste);
  }, [readFile]);

  async function startCamera() {
    if (!navigator.mediaDevices?.getUserMedia) {
      setState({ phase: 'error', message: t.cameraUnsupported });
      return;
    }
    setFileName(undefined);
    stopCamera();
    const session = cameraSessionRef.current;
    try {
      const [jsQR, stream] = await Promise.all([
        loadJsQr(),
        // Câmera traseira no celular; no computador, a que existir.
        navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false }),
      ]);
      if (session !== cameraSessionRef.current) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }
      streamRef.current = stream;
      setState({ phase: 'camera' });
      // O <video> só existe depois do render da fase "camera".
      requestAnimationFrame(() => {
        const video = videoRef.current;
        if (!video) return;
        video.srcObject = stream;
        // play() devolve Promise nos navegadores atuais, mas não em alguns
        // antigos — sem o `?.`, `.catch` de undefined quebraria a leitura.
        video.play()?.catch(() => {});
        timerRef.current = window.setInterval(() => {
          const text = decodeQrFromVideo(jsQR, video);
          if (text !== null) {
            stopCamera();
            showResult(text);
          }
        }, CAMERA_SCAN_INTERVAL_MS);
      });
    } catch (error) {
      if (session !== cameraSessionRef.current) return; // pedido já abandonado
      stopCamera();
      const name = error instanceof DOMException ? error.name : '';
      const message =
        name === 'NotAllowedError' || name === 'SecurityError'
          ? t.cameraDenied
          : name === 'NotFoundError' || name === 'OverconstrainedError'
            ? t.cameraMissing
            : t.cameraError;
      setState({ phase: 'error', message });
    }
  }

  function handleStopCamera() {
    stopCamera();
    setState({ phase: 'idle' });
  }

  async function handleCopy(text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
    } catch {
      // Clipboard pode ser bloqueado pelo navegador; o texto continua visível pra copiar à mão.
    }
  }

  const isBusy = state.phase === 'loading';
  const isCamera = state.phase === 'camera';

  return (
    <section className="qrcode-reader-form">
      <h3>{t.heading}</h3>

      <FileDropZone
        id="qrcode-reader-file"
        srLabel={t.fileLabel}
        accept="image/*"
        disabled={isBusy}
        selectedLabel={fileName}
        onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = ''; // permite escolher o mesmo arquivo de novo
          if (!file) return;
          setFileName(file.name);
          void readFile(file);
        }}
      />
      <p className="qrcode-reader-paste-hint">{t.pasteHint}</p>

      <div className="qrcode-reader-actions">
        {isCamera ? (
          <button type="button" onClick={handleStopCamera}>
            {t.stopCamera}
          </button>
        ) : (
          <button type="button" onClick={startCamera} disabled={isBusy}>
            {t.startCamera}
          </button>
        )}
      </div>

      {isCamera && (
        <div className="qrcode-reader-camera">
          <video ref={videoRef} muted playsInline aria-label={t.cameraAria} />
          <p>{t.cameraHint}</p>
        </div>
      )}

      {isBusy && <p className="qrcode-reader-status">{t.reading}</p>}

      {state.phase === 'error' && (
        <p className="error" role="alert">
          {state.message}
        </p>
      )}

      {state.phase === 'result' && (
        <div className="result" aria-live="polite">
          {state.content.kind === 'url' && (
            <>
              <h4>{t.linkFound}</h4>
              <p className="qrcode-reader-host">
                {t.site}: <strong>{state.content.host}</strong>
              </p>
              <p className="qrcode-reader-value">{state.content.href}</p>
              <p className="qrcode-reader-warning">⚠️ {t.linkWarning}</p>
              <div className="qrcode-reader-result-actions">
                <a className="qrcode-reader-open" href={state.content.href} target="_blank" rel="noopener noreferrer nofollow">
                  {t.openLink}
                </a>
                <button type="button" onClick={() => handleCopy(state.content.text)}>
                  {copied ? t.copied : t.copy}
                </button>
              </div>
            </>
          )}

          {state.content.kind === 'wifi' && (
            <>
              <h4>{t.wifiFound}</h4>
              <dl className="qrcode-reader-wifi">
                <dt>{t.network}</dt>
                <dd>
                  {state.content.ssid}
                  {state.content.hidden && ` (${t.hiddenNetwork})`}
                </dd>
                <dt>{t.security}</dt>
                <dd>{state.content.security || t.openNetwork}</dd>
                {state.content.password && (
                  <>
                    <dt>{t.password}</dt>
                    <dd className="qrcode-reader-value">{state.content.password}</dd>
                  </>
                )}
              </dl>
              {state.content.password && (
                <div className="qrcode-reader-result-actions">
                  <button type="button" onClick={() => handleCopy(state.content.kind === 'wifi' ? state.content.password : '')}>
                    {copied ? t.copied : t.copyPassword}
                  </button>
                </div>
              )}
            </>
          )}

          {state.content.kind === 'text' && (
            <>
              <h4>{t.textFound}</h4>
              <p className="qrcode-reader-value">{state.content.text}</p>
              <div className="qrcode-reader-result-actions">
                <button type="button" onClick={() => handleCopy(state.content.text)}>
                  {copied ? t.copied : t.copy}
                </button>
              </div>
            </>
          )}
        </div>
      )}

      <p className="hint">{t.hint}</p>
    </section>
  );
}
