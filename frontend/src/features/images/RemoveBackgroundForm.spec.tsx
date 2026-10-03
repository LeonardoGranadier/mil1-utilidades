import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { loadImageFile } from '../../utils/loadImageFile';
import { removeImageBackground } from '../../utils/removeImageBackground';
import { LanguageProvider } from '../../context/LanguageProvider';
import { RemoveBackgroundForm } from './RemoveBackgroundForm';

// jsdom não decodifica imagem nenhuma e não roda WASM/ONNX de verdade — o
// modelo real só é verificado num navegador de verdade (Playwright), não em
// teste automatizado. Mesmo raciocínio do ResizeImageForm.spec.tsx.
vi.mock('../../utils/loadImageFile', () => ({ loadImageFile: vi.fn() }));
vi.mock('../../utils/removeImageBackground', () => ({ removeImageBackground: vi.fn() }));

const loadImageFileMock = vi.mocked(loadImageFile);
const removeImageBackgroundMock = vi.mocked(removeImageBackground);

function fakeImageFile(): File {
  return new File(['fake-image-bytes'], 'foto.jpg', { type: 'image/jpeg' });
}

describe('RemoveBackgroundForm', () => {
  afterEach(() => {
    loadImageFileMock.mockReset();
    removeImageBackgroundMock.mockReset();
  });

  it('removes the background and shows a downloadable result next to the original', async () => {
    loadImageFileMock.mockResolvedValue({} as HTMLImageElement);
    removeImageBackgroundMock.mockResolvedValue(new Blob(['fake-png'], { type: 'image/png' }));
    const user = userEvent.setup();
    render(<RemoveBackgroundForm />);

    await user.upload(screen.getByLabelText('Imagem'), fakeImageFile());
    await user.click(screen.getByRole('button', { name: 'Remover fundo' }));

    expect(await screen.findByRole('img', { name: 'Imagem com o fundo removido' })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Imagem original' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Baixar PNG' })).toBeInTheDocument();
  });

  it('shows model download progress while processing', async () => {
    loadImageFileMock.mockResolvedValue({} as HTMLImageElement);
    let resolveRemoval: (blob: Blob) => void = () => {};
    removeImageBackgroundMock.mockImplementation(
      (_file, onProgress) =>
        new Promise((resolve) => {
          onProgress?.({ loaded: 3 * 1024 * 1024, total: 6 * 1024 * 1024, percent: 50 });
          resolveRemoval = resolve;
        }),
    );
    const user = userEvent.setup();
    render(<RemoveBackgroundForm />);

    await user.upload(screen.getByLabelText('Imagem'), fakeImageFile());
    await user.click(screen.getByRole('button', { name: 'Remover fundo' }));

    expect(await screen.findByText(/3\.0MB de 6\.0MB/)).toBeInTheDocument();
    resolveRemoval(new Blob());
  });

  it('shows a friendly error message when background removal fails', async () => {
    loadImageFileMock.mockResolvedValue({} as HTMLImageElement);
    removeImageBackgroundMock.mockRejectedValue(new Error('Falha ao processar a imagem.'));
    const user = userEvent.setup();
    render(<RemoveBackgroundForm />);

    await user.upload(screen.getByLabelText('Imagem'), fakeImageFile());
    await user.click(screen.getByRole('button', { name: 'Remover fundo' }));

    expect(await screen.findByText('Falha ao processar a imagem.')).toBeInTheDocument();
  });

  it('validates the file is a real image before loading the model', async () => {
    loadImageFileMock.mockRejectedValue(new Error('Não foi possível abrir essa imagem. Verifique se o arquivo não está corrompido.'));
    const user = userEvent.setup();
    render(<RemoveBackgroundForm />);

    await user.upload(screen.getByLabelText('Imagem'), fakeImageFile());
    await user.click(screen.getByRole('button', { name: 'Remover fundo' }));

    expect(
      await screen.findByText('Não foi possível abrir essa imagem. Verifique se o arquivo não está corrompido.'),
    ).toBeInTheDocument();
    expect(removeImageBackgroundMock).not.toHaveBeenCalled();
  });
});

describe('RemoveBackgroundForm in English', () => {
  afterEach(() => {
    localStorage.clear();
  });

  it('shows the form text in English when the language is EN', () => {
    localStorage.setItem('mil1:language', 'en');
    render(
      <LanguageProvider>
        <RemoveBackgroundForm />
      </LanguageProvider>,
    );

    expect(screen.getByRole('heading', { name: 'Remove image background' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Remove background' })).toBeInTheDocument();
    expect(screen.getByText(/Works best on photos of people/)).toBeInTheDocument();
    expect(screen.getByText('Choose a file')).toBeInTheDocument();
  });
});
