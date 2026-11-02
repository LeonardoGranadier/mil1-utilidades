import { useCallback, useEffect, useRef, useState } from 'react';
import { FileDropZone } from '../../components/FileDropZone';
import { useLanguage } from '../../context/useLanguage';
import { digitsOnly } from '../../utils/boleto';
import { type DecodedCode, decodeBarcodeImageData, loadZxing } from '../../utils/decodeBarcode';
import { classifyCode, decodeImageData, decodeQrFromFile, loadJsQr, type QrContent, videoFrame } from '../../utils/decodeQrCode';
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
    heading: 'Leitor de QR Code e código de barras',
    fileLabel: 'Imagem com QR Code ou código de barras',
    pasteHint: 'Também dá para colar um print com Ctrl+V.',
    reading: 'Lendo…',
    startCamera: '📷 Ler com a câmera',
    stopCamera: 'Parar câmera',
    cameraAria: 'Imagem da câmera',
    cameraHint: 'Aponte a câmera para o código. Código de barras: deixe na horizontal, ocupando boa parte da tela.',
    notFound:
      'Nenhum QR Code ou código de barras encontrado nessa imagem. Tente uma imagem mais nítida, com o código inteiro e a margem em volta.',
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
    barcodeFound: 'Código de barras',
    boletoBank: 'Boleto bancário',
    boletoCollection: 'Conta de consumo ou tributo',
    digitableLine: 'Linha digitável',
    amount: 'Valor',
    bank: 'Banco',
    copyDigitableLine: 'Copiar linha digitável',
    boletoWarning: 'Antes de pagar, confira no app do banco o valor e o nome de quem vai receber.',
    hint: 'Lido inteiro no seu navegador — a imagem e o vídeo da câmera não são enviados para nossos servidores.',
  },
  en: {
    heading: 'QR code and barcode reader',
    fileLabel: 'Image with a QR code or barcode',
    pasteHint: 'You can also paste a screenshot with Ctrl+V.',
    reading: 'Reading…',
    startCamera: '📷 Scan with camera',
    stopCamera: 'Stop camera',
    cameraAria: 'Camera image',
    cameraHint: 'Point the camera at the code. Barcodes: hold them horizontally, filling most of the screen.',
    notFound: 'No QR code or barcode found in this image. Try a sharper image showing the whole code and the margin around it.',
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
    barcodeFound: 'Barcode',
    boletoBank: 'Bank slip (boleto)',
    boletoCollection: 'Utility bill or tax slip',
    digitableLine: 'Digitable line',
    amount: 'Amount',
    bank: 'Bank',
    copyDigitableLine: 'Copy digitable line',
    boletoWarning: 'Before paying, check the amount and the payee name in your banking app.',
    hint: 'Read entirely in your browser — the image and the camera video are not sent to our servers.',
  },
};

// Intervalo entre leituras da câmera — ~6 por segundo é rápido o bastante
// pra parecer instantâneo sem esquentar celular.
const CAMERA_SCAN_INTERVAL_MS = 160;
// Código de barras longo (boleto: 44 dígitos numa faixa estreita) precisa
// de mais resolução que o QR.
const BARCODE_FRAME_MAX_SIDE = 1280;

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
  const jsQrRef = useRef<Awaited<ReturnType<typeof loadJsQr>> | null>(null);
  const zxingRef = useRef<Awaited<ReturnType<typeof loadZxing>> | null>(null);

  const stopCamera = useCallback(() => {
    cameraSessionRef.current += 1;
    if (timerRef.current !== null) window.clearInterval(timerRef.current);
    timerRef.current = null;
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
  }, []);

  // Sair da página com a câmera ligada não pode deixar a luz da câmera acesa.
  useEffect(() => stopCamera, [stopCamera]);

  function showResult(code: DecodedCode) {
    setCopied(false);
    setState({ phase: 'result', content: classifyCode(code) });
  }
  // O efeito da câmera vive mais que um render; lê a versão atual por ref.
  const showResultRef = useRef(showResult);
  useEffect(() => {
    showResultRef.current = showResult;
  });

  const readFile = useCallback(
    async (file: Blob) => {
      stopCamera();
      setState({ phase: 'loading' });
      try {
        const code = await decodeQrFromFile(file);
        if (code === null) setState({ phase: 'error', message: t.notFound });
        else showResult(code);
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
      jsQrRef.current = jsQR;
      // A zxing (código de barras) carrega em paralelo, sem atrasar a
      // câmera: até ela chegar, só o jsQR lê os quadros.
      zxingRef.current = null;
      loadZxing()
        .then((loaded) => {
          if (session === cameraSessionRef.current) zxingRef.current = loaded;
        })
        .catch(() => {}); // sem código de barras na câmera; o QR continua funcionando
      // A ligação com o <video> e a leitura começam no efeito abaixo, depois
      // que o React desenha a fase "camera".
      setState({ phase: 'camera' });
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

  // Liga a câmera ao <video> e começa a ler — num efeito, porque o <video>
  // só existe depois que o React desenha a fase "camera". Antes era um
  // requestAnimationFrame, que às vezes rodava antes do desenho: câmera
  // ligada, tela preta, nada lido (visto em produção, ~1 vez em 4).
  const isCameraPhase = state.phase === 'camera';
  useEffect(() => {
    if (!isCameraPhase) return;
    const video = videoRef.current;
    const stream = streamRef.current;
    const jsQR = jsQrRef.current;
    if (!video || !stream || !jsQR) return;
    const session = cameraSessionRef.current;
    video.srcObject = stream;
    // play() devolve Promise nos navegadores atuais, mas não em alguns
    // antigos — sem o `?.`, `.catch` de undefined quebraria a leitura.
    video.play()?.catch(() => {});
    let zxingBusy = false;
    const timer = window.setInterval(() => {
      const frame = videoFrame(video);
      if (!frame) return;
      const text = decodeImageData(jsQR, frame, false);
      if (text !== null) {
        stopCamera();
        showResultRef.current({ text, format: 'QRCode' });
        return;
      }
      // Uma leitura da zxing por vez (é assíncrona); o resultado só vale
      // se a câmera ainda for desta sessão.
      const zxing = zxingRef.current;
      if (!zxing || zxingBusy) return;
      const barcodeFrame = videoFrame(video, BARCODE_FRAME_MAX_SIDE);
      if (!barcodeFrame) return;
      zxingBusy = true;
      decodeBarcodeImageData(zxing, barcodeFrame, false)
        .then((found) => {
          if (found && session === cameraSessionRef.current) {
            stopCamera();
            showResultRef.current(found);
          }
        })
        .catch(() => {})
        .finally(() => {
          zxingBusy = false;
        });
    }, CAMERA_SCAN_INTERVAL_MS);
    timerRef.current = timer;
    return () => window.clearInterval(timer);
  }, [isCameraPhase, stopCamera]);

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
  const isCamera = isCameraPhase;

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

          {state.content.kind === 'boleto' && (
            <>
              <h4>{state.content.boleto.kind === 'bancario' ? t.boletoBank : t.boletoCollection}</h4>
              <dl className="qrcode-reader-wifi">
                {state.content.boleto.amount !== null && (
                  <>
                    <dt>{t.amount}</dt>
                    <dd>{state.content.boleto.amount.toLocaleString(language === 'pt' ? 'pt-BR' : 'en-US', { style: 'currency', currency: 'BRL' })}</dd>
                  </>
                )}
                {state.content.boleto.kind === 'bancario' && (
                  <>
                    <dt>{t.bank}</dt>
                    <dd>{state.content.boleto.bankCode}</dd>
                  </>
                )}
                <dt>{t.digitableLine}</dt>
                <dd className="qrcode-reader-value">{state.content.boleto.digitableLine}</dd>
              </dl>
              <p className="qrcode-reader-warning">⚠️ {t.boletoWarning}</p>
              <div className="qrcode-reader-result-actions">
                <button
                  type="button"
                  onClick={() => handleCopy(state.content.kind === 'boleto' ? digitsOnly(state.content.boleto.digitableLine) : '')}
                >
                  {copied ? t.copied : t.copyDigitableLine}
                </button>
              </div>
            </>
          )}

          {state.content.kind === 'barcode' && (
            <>
              <h4>
                {t.barcodeFound} ({state.content.format})
              </h4>
              <p className="qrcode-reader-value">{state.content.text}</p>
              <div className="qrcode-reader-result-actions">
                <button type="button" onClick={() => handleCopy(state.content.text)}>
                  {copied ? t.copied : t.copy}
                </button>
              </div>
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
