import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { enqueueTrim, getTrimJobStatus, getTrimResult } from '../../services/video';
import { TrimMediaForm } from './TrimMediaForm';

vi.mock('../../services/video', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../services/video')>();
  return { ...actual, enqueueTrim: vi.fn(), getTrimJobStatus: vi.fn(), getTrimResult: vi.fn() };
});

const enqueueTrimMock = vi.mocked(enqueueTrim);
const getTrimJobStatusMock = vi.mocked(getTrimJobStatus);
const getTrimResultMock = vi.mocked(getTrimResult);

function fakeAudioFile(): File {
  return new File(['fake-audio'], 'audio.wav', { type: 'audio/wav' });
}

describe('TrimMediaForm', () => {
  afterEach(() => {
    enqueueTrimMock.mockReset();
    getTrimJobStatusMock.mockReset();
    getTrimResultMock.mockReset();
  });

  it('defaults start to 0, polls, and renders an audio preview for an audio result', async () => {
    enqueueTrimMock.mockResolvedValue({ jobId: 'job-1' });
    getTrimJobStatusMock.mockResolvedValue({ status: 'completed' });
    getTrimResultMock.mockResolvedValue(new Blob(['fake-mp3'], { type: 'audio/mpeg' }));
    const user = userEvent.setup();
    render(<TrimMediaForm />);

    expect(screen.getByLabelText('Início (segundos)')).toHaveValue('0');

    await user.upload(screen.getByLabelText('Arquivo de áudio ou vídeo'), fakeAudioFile());
    await user.type(screen.getByLabelText('Fim (segundos)'), '10');
    await user.click(screen.getByRole('button', { name: 'Cortar' }));

    expect(enqueueTrimMock).toHaveBeenCalledWith(expect.any(File), '0', '10');
    expect(getTrimJobStatusMock).toHaveBeenCalledWith('job-1');
    expect(await screen.findByRole('button', { name: 'Baixar' })).toBeInTheDocument();
    expect(document.querySelector('audio')).toBeInTheDocument();
    expect(document.querySelector('video')).not.toBeInTheDocument();
  });

  it('renders a video preview for a video result', async () => {
    enqueueTrimMock.mockResolvedValue({ jobId: 'job-2' });
    getTrimJobStatusMock.mockResolvedValue({ status: 'completed' });
    getTrimResultMock.mockResolvedValue(new Blob(['fake-mp4'], { type: 'video/mp4' }));
    const user = userEvent.setup();
    render(<TrimMediaForm />);

    await user.upload(screen.getByLabelText('Arquivo de áudio ou vídeo'), fakeAudioFile());
    await user.type(screen.getByLabelText('Fim (segundos)'), '5');
    await user.click(screen.getByRole('button', { name: 'Cortar' }));

    await screen.findByRole('button', { name: 'Baixar' });
    expect(document.querySelector('video')).toBeInTheDocument();
  });

  it('shows the backend error message on failure', async () => {
    enqueueTrimMock.mockRejectedValue(new Error('Arquivo não reconhecido como um áudio ou vídeo válido.'));
    const user = userEvent.setup();
    render(<TrimMediaForm />);

    await user.upload(screen.getByLabelText('Arquivo de áudio ou vídeo'), fakeAudioFile());
    await user.type(screen.getByLabelText('Fim (segundos)'), '10');
    await user.click(screen.getByRole('button', { name: 'Cortar' }));

    expect(await screen.findByText('Arquivo não reconhecido como um áudio ou vídeo válido.')).toBeInTheDocument();
  });
});
