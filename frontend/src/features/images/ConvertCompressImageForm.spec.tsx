import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { convertCompressImage } from '../../utils/convertCompressImage';
import { LanguageProvider } from '../../context/LanguageProvider';
import { ConvertCompressImageForm } from './ConvertCompressImageForm';

vi.mock('../../utils/convertCompressImage', () => ({ convertCompressImage: vi.fn() }));

const convertCompressImageMock = vi.mocked(convertCompressImage);

function fakeImageFile(sizeBytes = 1000): File {
  return new File([new Uint8Array(sizeBytes)], 'foto.png', { type: 'image/png' });
}

describe('ConvertCompressImageForm', () => {
  afterEach(() => {
    convertCompressImageMock.mockReset();
  });

  it('defaults to JPEG at 80% quality and converts', async () => {
    convertCompressImageMock.mockResolvedValue(new Blob([new Uint8Array(400)], { type: 'image/jpeg' }));
    const user = userEvent.setup();
    render(<ConvertCompressImageForm />);

    expect(screen.getByLabelText('Formato de saída')).toHaveValue('image/jpeg');
    expect(screen.getByText('Qualidade: 80%')).toBeInTheDocument();

    await user.upload(screen.getByLabelText('Imagem'), fakeImageFile());
    await user.click(screen.getByRole('button', { name: 'Converter' }));

    expect(convertCompressImageMock).toHaveBeenCalledWith(expect.any(File), 'image/jpeg', 0.8);
    expect(await screen.findByRole('img', { name: 'Imagem convertida' })).toBeInTheDocument();
    expect(screen.getByText('60% menor que o original')).toBeInTheDocument();
  });

  it('hides the quality slider for PNG (lossless, quality does not apply)', async () => {
    const user = userEvent.setup();
    render(<ConvertCompressImageForm />);

    await user.selectOptions(screen.getByLabelText('Formato de saída'), 'PNG (sem perda)');

    expect(screen.queryByText(/Qualidade:/)).not.toBeInTheDocument();
  });

  it('shows an error message on failure', async () => {
    convertCompressImageMock.mockRejectedValue(new Error('Não foi possível processar essa imagem.'));
    const user = userEvent.setup();
    render(<ConvertCompressImageForm />);

    await user.upload(screen.getByLabelText('Imagem'), fakeImageFile());
    await user.click(screen.getByRole('button', { name: 'Converter' }));

    expect(await screen.findByText('Não foi possível processar essa imagem.')).toBeInTheDocument();
  });
});

describe('ConvertCompressImageForm in English', () => {
  afterEach(() => {
    localStorage.clear();
  });

  it('shows the form text in English when the language is EN', () => {
    localStorage.setItem('mil1:language', 'en');
    render(
      <LanguageProvider>
        <ConvertCompressImageForm />
      </LanguageProvider>,
    );

    expect(screen.getByRole('heading', { name: 'Convert/compress image' })).toBeInTheDocument();
    expect(screen.getByLabelText('Output format')).toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'PNG (lossless)' })).toBeInTheDocument();
    expect(screen.getByText('Quality: 80%')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Convert' })).toBeInTheDocument();
    expect(screen.getByText('Choose a file')).toBeInTheDocument();
  });
});
