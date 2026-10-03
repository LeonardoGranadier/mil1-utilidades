import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { cropImage } from '../../utils/cropImage';
import { loadImageFile } from '../../utils/loadImageFile';
import { LanguageProvider } from '../../context/LanguageProvider';
import { CropImageForm } from './CropImageForm';

vi.mock('../../utils/loadImageFile', () => ({ loadImageFile: vi.fn() }));
vi.mock('../../utils/cropImage', () => ({ cropImage: vi.fn() }));

const loadImageFileMock = vi.mocked(loadImageFile);
const cropImageMock = vi.mocked(cropImage);

function fakeImageFile(): File {
  return new File(['fake-image-bytes'], 'foto.png', { type: 'image/png' });
}

describe('CropImageForm', () => {
  afterEach(() => {
    loadImageFileMock.mockReset();
    cropImageMock.mockReset();
  });

  it('pre-fills the crop fields to the full original image', async () => {
    loadImageFileMock.mockResolvedValue({ naturalWidth: 800, naturalHeight: 600 } as HTMLImageElement);
    const user = userEvent.setup();
    render(<CropImageForm />);

    await user.upload(screen.getByLabelText('Imagem'), fakeImageFile());

    expect(await screen.findByText('Tamanho original: 800 × 600px')).toBeInTheDocument();
    expect(screen.getByLabelText('Posição X')).toHaveValue('0');
    expect(screen.getByLabelText('Posição Y')).toHaveValue('0');
    expect(screen.getByLabelText('Largura')).toHaveValue('800');
    expect(screen.getByLabelText('Altura')).toHaveValue('600');
  });

  it('crops with the given rectangle and shows a downloadable result', async () => {
    loadImageFileMock.mockResolvedValue({ naturalWidth: 800, naturalHeight: 600 } as HTMLImageElement);
    cropImageMock.mockResolvedValue(new Blob(['fake-png'], { type: 'image/png' }));
    const user = userEvent.setup();
    render(<CropImageForm />);

    await user.upload(screen.getByLabelText('Imagem'), fakeImageFile());
    await screen.findByText('Tamanho original: 800 × 600px');

    await user.clear(screen.getByLabelText('Posição X'));
    await user.type(screen.getByLabelText('Posição X'), '50');
    await user.clear(screen.getByLabelText('Largura'));
    await user.type(screen.getByLabelText('Largura'), '400');
    await user.click(screen.getByRole('button', { name: 'Cortar' }));

    expect(cropImageMock).toHaveBeenCalledWith(expect.any(File), 50, 0, 400, 600);
    expect(await screen.findByRole('img', { name: 'Imagem cortada' })).toBeInTheDocument();
  });

  it('shows an error message when the crop area is invalid', async () => {
    loadImageFileMock.mockResolvedValue({ naturalWidth: 800, naturalHeight: 600 } as HTMLImageElement);
    cropImageMock.mockRejectedValue(new Error('A área de corte precisa estar dentro dos limites da imagem original.'));
    const user = userEvent.setup();
    render(<CropImageForm />);

    await user.upload(screen.getByLabelText('Imagem'), fakeImageFile());
    await screen.findByText('Tamanho original: 800 × 600px');
    await user.click(screen.getByRole('button', { name: 'Cortar' }));

    expect(
      await screen.findByText('A área de corte precisa estar dentro dos limites da imagem original.'),
    ).toBeInTheDocument();
  });
});

describe('CropImageForm in English', () => {
  afterEach(() => {
    localStorage.clear();
  });

  it('shows the form text in English when the language is EN', () => {
    localStorage.setItem('mil1:language', 'en');
    render(
      <LanguageProvider>
        <CropImageForm />
      </LanguageProvider>,
    );

    expect(screen.getByRole('heading', { name: 'Crop image' })).toBeInTheDocument();
    expect(screen.getByLabelText('X position')).toBeInTheDocument();
    expect(screen.getByLabelText('Width')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Crop' })).toBeInTheDocument();
    expect(screen.getByText('Choose a file')).toBeInTheDocument();
  });
});
