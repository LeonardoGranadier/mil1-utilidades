import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { enqueueSubtitle, getSubtitleJobStatus } from '../../services/audio';
import { SubtitleForm } from './SubtitleForm';

vi.mock('../../services/audio', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../services/audio')>();
  return { ...actual, enqueueSubtitle: vi.fn(), getSubtitleJobStatus: vi.fn() };
});

const enqueueSubtitleMock = vi.mocked(enqueueSubtitle);
const getSubtitleJobStatusMock = vi.mocked(getSubtitleJobStatus);

function fakeAudioFile(): File {
  return new File(['fake-audio'], 'audio.wav', { type: 'audio/wav' });
}

// Só o `size` importa para a checagem do formulário — evita alocar 26 MB.
function oversizedAudioFile(): File {
  const file = fakeAudioFile();
  Object.defineProperty(file, 'size', { value: 26 * 1024 * 1024 });
  return file;
}

describe('SubtitleForm', () => {
  afterEach(() => {
    enqueueSubtitleMock.mockReset();
    getSubtitleJobStatusMock.mockReset();
  });

  it('enqueues, polls, and renders the .srt result with a download button', async () => {
    enqueueSubtitleMock.mockResolvedValue({ jobId: 'job-1' });
    const srt = '1\n00:00:00,000 --> 00:00:02,000\nOlá mundo\n';
    getSubtitleJobStatusMock.mockResolvedValue({ status: 'completed', text: srt });
    const user = userEvent.setup();
    render(<SubtitleForm />);

    await user.upload(screen.getByLabelText('Arquivo de áudio'), fakeAudioFile());
    await user.click(screen.getByRole('button', { name: 'Gerar legenda' }));

    expect(enqueueSubtitleMock).toHaveBeenCalledWith(expect.any(File), undefined);
    expect(getSubtitleJobStatusMock).toHaveBeenCalledWith('job-1');
    expect(await screen.findByRole('button', { name: 'Baixar .srt' })).toBeInTheDocument();
    expect((document.querySelector('textarea') as HTMLTextAreaElement).value).toBe(srt);
  });

  it('passes the language when provided', async () => {
    enqueueSubtitleMock.mockResolvedValue({ jobId: 'job-2' });
    getSubtitleJobStatusMock.mockResolvedValue({ status: 'completed', text: 'legenda' });
    const user = userEvent.setup();
    render(<SubtitleForm />);

    await user.upload(screen.getByLabelText('Arquivo de áudio'), fakeAudioFile());
    await user.type(screen.getByLabelText('Idioma (opcional)'), 'en');
    await user.click(screen.getByRole('button', { name: 'Gerar legenda' }));

    expect(enqueueSubtitleMock).toHaveBeenCalledWith(expect.any(File), 'en');
  });

  it('shows the backend error message on failure', async () => {
    enqueueSubtitleMock.mockRejectedValue(new Error('Arquivo de áudio inválido.'));
    const user = userEvent.setup();
    render(<SubtitleForm />);

    await user.upload(screen.getByLabelText('Arquivo de áudio'), fakeAudioFile());
    await user.click(screen.getByRole('button', { name: 'Gerar legenda' }));

    expect(await screen.findByText('Arquivo de áudio inválido.')).toBeInTheDocument();
  });

  it('recusa antes de enviar um áudio acima de 25 MB (limite da transcrição, ADR-078)', async () => {
    const user = userEvent.setup();
    render(<SubtitleForm />);

    await user.upload(screen.getByLabelText('Arquivo de áudio'), oversizedAudioFile());
    await user.click(screen.getByRole('button', { name: 'Gerar legenda' }));

    expect(await screen.findByText(/passa de 25 MB/)).toBeInTheDocument();
    expect(enqueueSubtitleMock).not.toHaveBeenCalled();
  });
});
