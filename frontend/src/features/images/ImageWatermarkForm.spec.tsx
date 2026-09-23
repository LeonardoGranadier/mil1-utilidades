import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { watermarkImage } from '../../utils/watermarkImage';
import { ImageWatermarkForm } from './ImageWatermarkForm';

vi.mock('../../utils/watermarkImage', () => ({ watermarkImage: vi.fn() }));

const watermarkImageMock = vi.mocked(watermarkImage);

function fakeImageFile(): File {
  return new File(['fake-image-bytes'], 'foto.png', { type: 'image/png' });
}

describe('ImageWatermarkForm', () => {
  afterEach(() => {
    watermarkImageMock.mockReset();
  });

  it('applies a text watermark and shows a downloadable result', async () => {
    watermarkImageMock.mockResolvedValue(new Blob(['fake-png'], { type: 'image/png' }));
    const user = userEvent.setup();
    render(<ImageWatermarkForm />);

    await user.upload(screen.getByLabelText('Imagem'), fakeImageFile());
    await user.type(screen.getByLabelText('Texto da marca d\'água'), 'RASCUNHO');
    await user.click(screen.getByRole('button', { name: 'Aplicar marca d’água' }));

    expect(watermarkImageMock).toHaveBeenCalledWith(expect.any(File), 'RASCUNHO');
    expect(await screen.findByRole('img', { name: "Imagem com marca d'água" })).toBeInTheDocument();
  });

  it('shows an error message on failure', async () => {
    watermarkImageMock.mockRejectedValue(new Error('Não foi possível processar essa imagem.'));
    const user = userEvent.setup();
    render(<ImageWatermarkForm />);

    await user.upload(screen.getByLabelText('Imagem'), fakeImageFile());
    await user.type(screen.getByLabelText('Texto da marca d\'água'), 'RASCUNHO');
    await user.click(screen.getByRole('button', { name: 'Aplicar marca d’água' }));

    expect(await screen.findByText('Não foi possível processar essa imagem.')).toBeInTheDocument();
  });
});
