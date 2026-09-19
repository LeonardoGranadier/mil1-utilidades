import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { imageToPdf } from '../../services/pdf';
import { ImageToPdfForm } from './ImageToPdfForm';

vi.mock('../../services/pdf', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../services/pdf')>();
  return { ...actual, imageToPdf: vi.fn() };
});

const imageToPdfMock = vi.mocked(imageToPdf);

function fakeImageFile(): File {
  return new File(['fake-png-bytes'], 'foto.png', { type: 'image/png' });
}

describe('ImageToPdfForm', () => {
  afterEach(() => {
    imageToPdfMock.mockReset();
  });

  it('converts an image and offers the resulting PDF for download', async () => {
    imageToPdfMock.mockResolvedValue(new Blob(['%PDF-1.4'], { type: 'application/pdf' }));
    const user = userEvent.setup();
    render(<ImageToPdfForm />);

    await user.upload(screen.getByLabelText('Imagem'), fakeImageFile());
    await user.click(screen.getByRole('button', { name: 'Converter' }));

    expect(await screen.findByRole('button', { name: 'Baixar PDF' })).toBeInTheDocument();
    expect(imageToPdfMock).toHaveBeenCalledTimes(1);
  });

  it('shows the backend error message on failure', async () => {
    imageToPdfMock.mockRejectedValue(new Error('Apenas imagens JPEG ou PNG podem ser convertidas em PDF.'));
    const user = userEvent.setup();
    render(<ImageToPdfForm />);

    await user.upload(screen.getByLabelText('Imagem'), fakeImageFile());
    await user.click(screen.getByRole('button', { name: 'Converter' }));

    expect(await screen.findByText('Apenas imagens JPEG ou PNG podem ser convertidas em PDF.')).toBeInTheDocument();
  });
});
