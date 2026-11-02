import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { decodeQrFromFile } from '../../utils/decodeQrCode';
import { QrCodeReaderForm } from './QrCodeReaderForm';

vi.mock('../../utils/decodeQrCode', async (importOriginal) => {
  const original = await importOriginal<typeof import('../../utils/decodeQrCode')>();
  return { ...original, decodeQrFromFile: vi.fn() };
});

const png = () => new File(['x'], 'qr.png', { type: 'image/png' });

const qr = (text: string) => ({ text, format: 'QRCode' });

async function upload(text: string | null, format = 'QRCode') {
  vi.mocked(decodeQrFromFile).mockResolvedValue(text === null ? null : { text, format });
  const user = userEvent.setup();
  render(<QrCodeReaderForm />);
  await user.upload(screen.getByLabelText('Imagem com QR Code ou código de barras'), png());
  return user;
}

describe('QrCodeReaderForm (ADR-084)', () => {
  const originalMediaDevices = navigator.mediaDevices;
  afterEach(() => {
    Object.defineProperty(navigator, 'mediaDevices', { value: originalMediaDevices, configurable: true });
    vi.mocked(decodeQrFromFile).mockReset();
  });

  it('shows a link with the site highlighted, opening safely in a new tab', async () => {
    await upload('https://exemplo.com.br/cardapio');
    expect(await screen.findByText('Link encontrado')).toBeInTheDocument();
    expect(screen.getByText('exemplo.com.br')).toBeInTheDocument();
    const link = screen.getByRole('link', { name: 'Abrir link' });
    expect(link).toHaveAttribute('href', 'https://exemplo.com.br/cardapio');
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', expect.stringContaining('noopener'));
    expect(screen.getByText(/Confira o site antes de abrir/)).toBeInTheDocument();
  });

  it('never renders a javascript: payload as a link', async () => {
    await upload('javascript:alert(document.cookie)');
    expect(await screen.findByText('Texto encontrado')).toBeInTheDocument();
    expect(screen.getByText('javascript:alert(document.cookie)')).toBeInTheDocument();
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
  });

  it('shows Wi-Fi network details and copies the password', async () => {
    const user = await upload('WIFI:T:WPA;S:Cafe Central;P:senha123;;');
    // Depois do upload: userEvent.setup() instala o próprio clipboard falso.
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });

    expect(await screen.findByText('Rede Wi-Fi')).toBeInTheDocument();
    expect(screen.getByText('Cafe Central')).toBeInTheDocument();
    expect(screen.getByText('WPA')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Copiar senha' }));
    expect(writeText).toHaveBeenCalledWith('senha123');
    expect(screen.getByRole('button', { name: 'Copiado!' })).toBeInTheDocument();
  });

  it('turns a boleto barcode into the digitable line and copies only the digits (ADR-087)', async () => {
    const user = await upload('00193373700000001000500940144816060680935031', 'ITF');
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });

    expect(await screen.findByText('Boleto bancário')).toBeInTheDocument();
    expect(screen.getByText('00190.50095 40144.816069 06809.350314 3 37370000000100')).toBeInTheDocument();
    expect(screen.getByText('R$ 1,00')).toBeInTheDocument();
    expect(screen.getByText(/confira no app do banco/)).toBeInTheDocument();
    expect(screen.queryByRole('link')).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Copiar linha digitável' }));
    expect(writeText).toHaveBeenCalledWith('00190500954014481606906809350314337370000000100');
  });

  it('shows a product barcode as plain text with its format (ADR-087)', async () => {
    await upload('7891000315507', 'EAN13');
    expect(await screen.findByText('Código de barras (EAN-13)')).toBeInTheDocument();
    expect(screen.getByText('7891000315507')).toBeInTheDocument();
  });

  it('never turns a barcode into a link, even if it holds a URL (ADR-087)', async () => {
    await upload('https://exemplo.com', 'Code128');
    expect(await screen.findByText('Código de barras (Code 128)')).toBeInTheDocument();
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
  });

  it('shows an ITF code that is not a valid boleto as a plain barcode', async () => {
    await upload('00193373700000001000500940144816060680935032', 'ITF'); // último dígito trocado
    expect(await screen.findByText('Código de barras (ITF)')).toBeInTheDocument();
    expect(screen.queryByText('Boleto bancário')).not.toBeInTheDocument();
  });

  it('explains when no QR code is found', async () => {
    await upload(null);
    expect(await screen.findByRole('alert')).toHaveTextContent('Nenhum QR Code ou código de barras encontrado');
  });

  it('reads an image pasted with Ctrl+V', async () => {
    vi.mocked(decodeQrFromFile).mockResolvedValue(qr('colado'));
    render(<QrCodeReaderForm />);
    const file = png();
    await act(async () => {
      fireEvent.paste(document, { clipboardData: { items: [{ type: 'image/png', getAsFile: () => file }] } });
    });
    expect(await screen.findByText('colado')).toBeInTheDocument();
    expect(decodeQrFromFile).toHaveBeenCalledWith(file);
  });

  it('ignores pasted text (does not hijack pasting into other fields)', async () => {
    render(<QrCodeReaderForm />);
    await act(async () => {
      fireEvent.paste(document, { clipboardData: { items: [{ type: 'text/plain', getAsFile: () => null }] } });
    });
    expect(decodeQrFromFile).not.toHaveBeenCalled();
  });

  it('explains when the browser has no camera API', async () => {
    Object.defineProperty(navigator, 'mediaDevices', { value: undefined, configurable: true });
    const user = userEvent.setup();
    render(<QrCodeReaderForm />);
    await user.click(screen.getByRole('button', { name: '📷 Ler com a câmera' }));
    expect(screen.getByRole('alert')).toHaveTextContent('não permite usar a câmera');
  });

  it('explains when camera permission is denied', async () => {
    const getUserMedia = vi.fn().mockRejectedValue(new DOMException('denied', 'NotAllowedError'));
    Object.defineProperty(navigator, 'mediaDevices', { value: { getUserMedia }, configurable: true });
    const user = userEvent.setup();
    render(<QrCodeReaderForm />);
    await user.click(screen.getByRole('button', { name: '📷 Ler com a câmera' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('permissão da câmera foi negada');
    expect(getUserMedia).toHaveBeenCalledWith({ video: { facingMode: 'environment' }, audio: false });
  });

  it('turns the camera off when leaving the page', async () => {
    const stop = vi.fn();
    const stream = { getTracks: () => [{ stop }] } as unknown as MediaStream;
    Object.defineProperty(navigator, 'mediaDevices', { value: { getUserMedia: vi.fn().mockResolvedValue(stream) }, configurable: true });
    const user = userEvent.setup();
    const { unmount } = render(<QrCodeReaderForm />);
    await user.click(screen.getByRole('button', { name: '📷 Ler com a câmera' }));
    expect(await screen.findByRole('button', { name: 'Parar câmera' })).toBeInTheDocument();
    unmount();
    expect(stop).toHaveBeenCalled();
  });

  it('attaches the camera to the video even if a frame callback runs before React renders it (ADR-087 fix)', async () => {
    // Em produção, ~1 vez em 4 o requestAnimationFrame rodava antes do
    // <video> existir: câmera ligada, tela preta, nada lido.
    const stream = { getTracks: () => [{ stop: vi.fn() }] } as unknown as MediaStream;
    Object.defineProperty(navigator, 'mediaDevices', { value: { getUserMedia: vi.fn().mockResolvedValue(stream) }, configurable: true });
    const raf = vi.spyOn(window, 'requestAnimationFrame').mockImplementation((callback) => {
      callback(0); // imediato: antes do próximo render
      return 0;
    });
    const play = vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue(undefined);
    const user = userEvent.setup();
    render(<QrCodeReaderForm />);

    await user.click(screen.getByRole('button', { name: '📷 Ler com a câmera' }));
    const video = (await screen.findByLabelText('Imagem da câmera')) as HTMLVideoElement;

    expect(video.srcObject).toBe(stream);
    expect(play).toHaveBeenCalled();
    raf.mockRestore();
    play.mockRestore();
  });

  it('stop button turns the camera off', async () => {
    const stop = vi.fn();
    const stream = { getTracks: () => [{ stop }] } as unknown as MediaStream;
    Object.defineProperty(navigator, 'mediaDevices', { value: { getUserMedia: vi.fn().mockResolvedValue(stream) }, configurable: true });
    const user = userEvent.setup();
    render(<QrCodeReaderForm />);
    await user.click(screen.getByRole('button', { name: '📷 Ler com a câmera' }));
    await user.click(await screen.findByRole('button', { name: 'Parar câmera' }));
    expect(stop).toHaveBeenCalled();
    expect(screen.getByRole('button', { name: '📷 Ler com a câmera' })).toBeInTheDocument();
  });

  it('discards a camera stream that arrives after the user already uploaded an image', async () => {
    const stop = vi.fn();
    const stream = { getTracks: () => [{ stop }] } as unknown as MediaStream;
    let grant!: (value: MediaStream) => void;
    const getUserMedia = vi.fn(() => new Promise<MediaStream>((resolve) => (grant = resolve)));
    Object.defineProperty(navigator, 'mediaDevices', { value: { getUserMedia }, configurable: true });
    vi.mocked(decodeQrFromFile).mockResolvedValue(qr('da imagem'));
    const user = userEvent.setup();
    render(<QrCodeReaderForm />);

    await user.click(screen.getByRole('button', { name: '📷 Ler com a câmera' }));
    // Permissão ainda pendente — a pessoa desiste e envia uma imagem.
    await user.upload(screen.getByLabelText('Imagem com QR Code ou código de barras'), png());
    expect(await screen.findByText('da imagem')).toBeInTheDocument();

    await act(async () => grant(stream));
    expect(stop).toHaveBeenCalled();
    expect(screen.getByText('da imagem')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Parar câmera' })).not.toBeInTheDocument();
  });
});
