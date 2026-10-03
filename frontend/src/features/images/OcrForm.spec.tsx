import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { enqueueOcr, getOcrJobStatus } from '../../services/images';
import { LanguageProvider } from '../../context/LanguageProvider';
import { OcrForm } from './OcrForm';

vi.mock('../../services/images', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../services/images')>();
  return { ...actual, enqueueOcr: vi.fn(), getOcrJobStatus: vi.fn() };
});

const enqueueOcrMock = vi.mocked(enqueueOcr);
const getOcrJobStatusMock = vi.mocked(getOcrJobStatus);

function fakeImageFile(): File {
  return new File(['fake-png-bytes'], 'foto.png', { type: 'image/png' });
}

describe('OcrForm', () => {
  afterEach(() => {
    enqueueOcrMock.mockReset();
    getOcrJobStatusMock.mockReset();
  });

  it('enqueues, polls once, and shows the text once the job is already completed', async () => {
    enqueueOcrMock.mockResolvedValue({ jobId: 'job-1' });
    getOcrJobStatusMock.mockResolvedValue({ status: 'completed', text: 'HELLO WORLD' });
    const user = userEvent.setup();
    render(<OcrForm />);

    await user.upload(screen.getByLabelText('Imagem'), fakeImageFile());
    await user.click(screen.getByRole('button', { name: 'Extrair texto' }));

    expect(await screen.findByDisplayValue('HELLO WORLD')).toBeInTheDocument();
    expect(enqueueOcrMock).toHaveBeenCalledTimes(1);
    expect(getOcrJobStatusMock).toHaveBeenCalledWith('job-1');
  });

  it('keeps the submit button disabled until a file is chosen', () => {
    render(<OcrForm />);

    expect(screen.getByRole('button', { name: 'Extrair texto' })).toBeDisabled();
  });

  it('shows the backend error message if enqueueing fails', async () => {
    enqueueOcrMock.mockRejectedValue(new Error('Não foi possível processar a imagem.'));
    const user = userEvent.setup();
    render(<OcrForm />);

    await user.upload(screen.getByLabelText('Imagem'), fakeImageFile());
    await user.click(screen.getByRole('button', { name: 'Extrair texto' }));

    expect(await screen.findByText('Não foi possível processar a imagem.')).toBeInTheDocument();
  });

  it('shows the backend error message when the job fails', async () => {
    enqueueOcrMock.mockResolvedValue({ jobId: 'job-1' });
    getOcrJobStatusMock.mockResolvedValue({ status: 'failed', message: 'Não foi possível processar a imagem.' });
    const user = userEvent.setup();
    render(<OcrForm />);

    await user.upload(screen.getByLabelText('Imagem'), fakeImageFile());
    await user.click(screen.getByRole('button', { name: 'Extrair texto' }));

    expect(await screen.findByText('Não foi possível processar a imagem.')).toBeInTheDocument();
  });

  it('copies the extracted text to the clipboard', async () => {
    enqueueOcrMock.mockResolvedValue({ jobId: 'job-1' });
    getOcrJobStatusMock.mockResolvedValue({ status: 'completed', text: 'HELLO WORLD' });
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

describe('OcrForm in English', () => {
  afterEach(() => {
    localStorage.clear();
  });

  it('shows the form text in English when the language is EN', () => {
    localStorage.setItem('mil1:language', 'en');
    render(
      <LanguageProvider>
        <OcrForm />
      </LanguageProvider>,
    );

    expect(screen.getByRole('heading', { name: 'Image to text (OCR)' })).toBeInTheDocument();
    expect(screen.getByLabelText('Image')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Extract text' })).toBeInTheDocument();
    expect(screen.getByText('Choose a file')).toBeInTheDocument();
  });
});
