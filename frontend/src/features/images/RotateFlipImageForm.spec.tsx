import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { rotateFlipImage } from '../../utils/rotateFlipImage';
import { LanguageProvider } from '../../context/LanguageProvider';
import { RotateFlipImageForm } from './RotateFlipImageForm';

vi.mock('../../utils/rotateFlipImage', () => ({ rotateFlipImage: vi.fn() }));

const rotateFlipImageMock = vi.mocked(rotateFlipImage);

function fakeImageFile(): File {
  return new File(['fake-image-bytes'], 'foto.png', { type: 'image/png' });
}

describe('RotateFlipImageForm', () => {
  afterEach(() => {
    rotateFlipImageMock.mockReset();
  });

  it('defaults to 90°, no flip, and applies the transform', async () => {
    const resultBlob = new Blob(['fake-png'], { type: 'image/png' });
    rotateFlipImageMock.mockResolvedValue(resultBlob);
    const user = userEvent.setup();
    render(<RotateFlipImageForm />);

    expect(screen.getByLabelText('Ângulo de rotação')).toHaveValue('90');

    await user.upload(screen.getByLabelText('Imagem'), fakeImageFile());
    await user.click(screen.getByRole('button', { name: 'Aplicar' }));

    expect(rotateFlipImageMock).toHaveBeenCalledWith(expect.any(File), 90, false, false);
    expect(await screen.findByRole('img', { name: 'Imagem girada/espelhada' })).toBeInTheDocument();
  });

  it('passes the chosen rotation and flip options', async () => {
    rotateFlipImageMock.mockResolvedValue(new Blob(['fake-png'], { type: 'image/png' }));
    const user = userEvent.setup();
    render(<RotateFlipImageForm />);

    await user.upload(screen.getByLabelText('Imagem'), fakeImageFile());
    await user.selectOptions(screen.getByLabelText('Ângulo de rotação'), '180');
    await user.click(screen.getByLabelText('Espelhar horizontalmente'));
    await user.click(screen.getByLabelText('Espelhar verticalmente'));
    await user.click(screen.getByRole('button', { name: 'Aplicar' }));

    expect(rotateFlipImageMock).toHaveBeenCalledWith(expect.any(File), 180, true, true);
  });

  it('shows an error message on failure', async () => {
    rotateFlipImageMock.mockRejectedValue(new Error('Não foi possível processar essa imagem.'));
    const user = userEvent.setup();
    render(<RotateFlipImageForm />);

    await user.upload(screen.getByLabelText('Imagem'), fakeImageFile());
    await user.click(screen.getByRole('button', { name: 'Aplicar' }));

    expect(await screen.findByText('Não foi possível processar essa imagem.')).toBeInTheDocument();
  });
});

describe('RotateFlipImageForm in English', () => {
  afterEach(() => {
    localStorage.clear();
  });

  it('shows the form text in English when the language is EN', () => {
    localStorage.setItem('mil1:language', 'en');
    render(
      <LanguageProvider>
        <RotateFlipImageForm />
      </LanguageProvider>,
    );

    expect(screen.getByRole('heading', { name: 'Rotate/flip image' })).toBeInTheDocument();
    expect(screen.getByLabelText('Rotation angle')).toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'Rotate 90° (counterclockwise)' })).toBeInTheDocument();
    expect(screen.getByLabelText('Flip horizontally')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Apply' })).toBeInTheDocument();
    expect(screen.getByText('Choose a file')).toBeInTheDocument();
  });
});
