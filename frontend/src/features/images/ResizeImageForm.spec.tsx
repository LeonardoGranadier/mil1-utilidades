import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { loadImageFile } from '../../utils/loadImageFile';
import { resizeImage } from '../../utils/resizeImage';
import { LanguageProvider } from '../../context/LanguageProvider';
import { ResizeImageForm } from './ResizeImageForm';

// jsdom não decodifica imagem nenhuma (`<img>.onload` nunca dispara pra
// blob:/data: URL — limitação documentada do próprio jsdom, confirmado
// testando antes de escrever isto). Por isso `loadImageFile`/`resizeImage`
// são mockados aqui — o processamento real de pixel só é verificado num
// navegador de verdade (Playwright), não em teste automatizado.
vi.mock('../../utils/loadImageFile', () => ({ loadImageFile: vi.fn() }));
vi.mock('../../utils/resizeImage', () => ({ resizeImage: vi.fn() }));

const loadImageFileMock = vi.mocked(loadImageFile);
const resizeImageMock = vi.mocked(resizeImage);

function fakeImageFile(): File {
  return new File(['fake-image-bytes'], 'foto.png', { type: 'image/png' });
}

describe('ResizeImageForm', () => {
  afterEach(() => {
    loadImageFileMock.mockReset();
    resizeImageMock.mockReset();
  });

  it('shows the original dimensions and pre-fills width/height after choosing a file', async () => {
    loadImageFileMock.mockResolvedValue({ naturalWidth: 800, naturalHeight: 600 } as HTMLImageElement);
    const user = userEvent.setup();
    render(<ResizeImageForm />);

    await user.upload(screen.getByLabelText('Imagem'), fakeImageFile());

    expect(await screen.findByText('Tamanho original: 800 × 600px')).toBeInTheDocument();
    expect(screen.getByLabelText('Largura (px)')).toHaveValue('800');
    expect(screen.getByLabelText('Altura (px)')).toHaveValue('600');
  });

  it('keeps the aspect ratio when editing width, with "manter proporção" checked by default', async () => {
    loadImageFileMock.mockResolvedValue({ naturalWidth: 800, naturalHeight: 600 } as HTMLImageElement);
    const user = userEvent.setup();
    render(<ResizeImageForm />);

    await user.upload(screen.getByLabelText('Imagem'), fakeImageFile());
    await screen.findByText('Tamanho original: 800 × 600px');

    await user.clear(screen.getByLabelText('Largura (px)'));
    await user.type(screen.getByLabelText('Largura (px)'), '400');

    expect(screen.getByLabelText('Altura (px)')).toHaveValue('300');
  });

  it('resizes and shows a downloadable result', async () => {
    loadImageFileMock.mockResolvedValue({ naturalWidth: 800, naturalHeight: 600 } as HTMLImageElement);
    const resultBlob = new Blob(['fake-png'], { type: 'image/png' });
    resizeImageMock.mockResolvedValue(resultBlob);
    const user = userEvent.setup();
    render(<ResizeImageForm />);

    await user.upload(screen.getByLabelText('Imagem'), fakeImageFile());
    await screen.findByText('Tamanho original: 800 × 600px');
    await user.click(screen.getByRole('button', { name: 'Redimensionar' }));

    expect(resizeImageMock).toHaveBeenCalledWith(expect.any(File), 800, 600);
    expect(await screen.findByRole('img', { name: 'Imagem redimensionada' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Baixar imagem' })).toBeInTheDocument();
  });

  it('shows an error message if resizing fails', async () => {
    loadImageFileMock.mockResolvedValue({ naturalWidth: 800, naturalHeight: 600 } as HTMLImageElement);
    resizeImageMock.mockRejectedValue(new Error('Não foi possível abrir essa imagem. Verifique se o arquivo não está corrompido.'));
    const user = userEvent.setup();
    render(<ResizeImageForm />);

    await user.upload(screen.getByLabelText('Imagem'), fakeImageFile());
    await screen.findByText('Tamanho original: 800 × 600px');
    await user.click(screen.getByRole('button', { name: 'Redimensionar' }));

    expect(
      await screen.findByText('Não foi possível abrir essa imagem. Verifique se o arquivo não está corrompido.'),
    ).toBeInTheDocument();
  });
});

describe('ResizeImageForm in English', () => {
  afterEach(() => {
    localStorage.clear();
  });

  it('shows the form text in English when the language is EN', () => {
    localStorage.setItem('mil1:language', 'en');
    render(
      <LanguageProvider>
        <ResizeImageForm />
      </LanguageProvider>,
    );

    expect(screen.getByRole('heading', { name: 'Resize image' })).toBeInTheDocument();
    expect(screen.getByLabelText('Width (px)')).toBeInTheDocument();
    expect(screen.getByLabelText('Keep aspect ratio')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Resize' })).toBeInTheDocument();
    expect(screen.getByText('Choose a file')).toBeInTheDocument();
  });

  it('runs the full resize flow in English', async () => {
    localStorage.setItem('mil1:language', 'en');
    loadImageFileMock.mockResolvedValue({ naturalWidth: 800, naturalHeight: 600 } as HTMLImageElement);
    resizeImageMock.mockResolvedValue(new Blob(['fake-png'], { type: 'image/png' }));
    const user = userEvent.setup();
    render(
      <LanguageProvider>
        <ResizeImageForm />
      </LanguageProvider>,
    );

    await user.upload(screen.getByLabelText('Image'), fakeImageFile());
    expect(await screen.findByText('Original size: 800 × 600px')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Resize' }));

    expect(await screen.findByRole('img', { name: 'Resized image' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Download image' })).toBeInTheDocument();
  });
});
