import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { extractTextFromImage } from '../../services/images';
import { OcrForm } from './OcrForm';

vi.mock('../../services/images', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../services/images')>();
  return { ...actual, extractTextFromImage: vi.fn() };
});

const extractTextFromImageMock = vi.mocked(extractTextFromImage);

function fakeImageFile(): File {
  return new File(['fake-png-bytes'], 'foto.png', { type: 'image/png' });
}

describe('OcrForm', () => {
  afterEach(() => {
    extractTextFromImageMock.mockReset();
  });

  it('extracts text from an uploaded image and shows it', async () => {
    extractTextFromImageMock.mockResolvedValue({ text: 'HELLO WORLD' });
    const user = userEvent.setup();
    render(<OcrForm />);

    await user.upload(screen.getByLabelText('Imagem'), fakeImageFile());
    await user.click(screen.getByRole('button', { name: 'Extrair texto' }));

    expect(await screen.findByDisplayValue('HELLO WORLD')).toBeInTheDocument();
    expect(extractTextFromImageMock).toHaveBeenCalledTimes(1);
  });

  it('keeps the submit button disabled until a file is chosen', () => {
    render(<OcrForm />);

    expect(screen.getByRole('button', { name: 'Extrair texto' })).toBeDisabled();
  });

  it('shows the backend error message on failure', async () => {
    extractTextFromImageMock.mockRejectedValue(new Error('Não foi possível processar a imagem.'));
    const user = userEvent.setup();
    render(<OcrForm />);

    await user.upload(screen.getByLabelText('Imagem'), fakeImageFile());
    await user.click(screen.getByRole('button', { name: 'Extrair texto' }));

    expect(await screen.findByText('Não foi possível processar a imagem.')).toBeInTheDocument();
  });

  it('copies the extracted text to the clipboard', async () => {
    extractTextFromImageMock.mockResolvedValue({ text: 'HELLO WORLD' });
    const user = userEvent.setup();
    // Depois de userEvent.setup(): ele define seu próprio navigator.clipboard
    // internamente, sobrescrevendo qualquer stub definido antes.
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
    render(<OcrForm />);

    await user.upload(screen.getByLabelText('Imagem'), fakeImageFile());
    await user.click(screen.getByRole('button', { name: 'Extrair texto' }));
    await screen.findByDisplayValue('HELLO WORLD');

    await user.click(screen.getByRole('button', { name: 'Copiar' }));

    expect(writeText).toHaveBeenCalledWith('HELLO WORLD');
    expect(await screen.findByRole('button', { name: 'Copiado!' })).toBeInTheDocument();
  });
});
