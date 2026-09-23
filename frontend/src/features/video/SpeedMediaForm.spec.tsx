import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { enqueueSpeed, getSpeedJobStatus, getSpeedResult } from '../../services/video';
import { SpeedMediaForm } from './SpeedMediaForm';

vi.mock('../../services/video', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../services/video')>();
  return { ...actual, enqueueSpeed: vi.fn(), getSpeedJobStatus: vi.fn(), getSpeedResult: vi.fn() };
});

const enqueueSpeedMock = vi.mocked(enqueueSpeed);
const getSpeedJobStatusMock = vi.mocked(getSpeedJobStatus);
const getSpeedResultMock = vi.mocked(getSpeedResult);

function fakeAudioFile(): File {
  return new File(['fake-audio'], 'audio.wav', { type: 'audio/wav' });
}

describe('SpeedMediaForm', () => {
  afterEach(() => {
    enqueueSpeedMock.mockReset();
    getSpeedJobStatusMock.mockReset();
    getSpeedResultMock.mockReset();
  });

  it('defaults the factor to 1.0, polls, and renders an audio preview for an audio result', async () => {
    enqueueSpeedMock.mockResolvedValue({ jobId: 'job-1' });
    getSpeedJobStatusMock.mockResolvedValue({ status: 'completed' });
    getSpeedResultMock.mockResolvedValue(new Blob(['fake-mp3'], { type: 'audio/mpeg' }));
    const user = userEvent.setup();
    render(<SpeedMediaForm />);

    expect(screen.getByLabelText('Fator de velocidade (0.5 a 2.0)')).toHaveValue('1.0');

    await user.upload(screen.getByLabelText('Arquivo de áudio ou vídeo'), fakeAudioFile());
    await user.click(screen.getByRole('button', { name: 'Aplicar' }));

    expect(enqueueSpeedMock).toHaveBeenCalledWith(expect.any(File), '1.0');
    expect(await screen.findByRole('button', { name: 'Baixar' })).toBeInTheDocument();
    expect(document.querySelector('audio')).toBeInTheDocument();
    expect(document.querySelector('video')).not.toBeInTheDocument();
  });

  it('renders a video preview for a video result', async () => {
    enqueueSpeedMock.mockResolvedValue({ jobId: 'job-2' });
    getSpeedJobStatusMock.mockResolvedValue({ status: 'completed' });
    getSpeedResultMock.mockResolvedValue(new Blob(['fake-mp4'], { type: 'video/mp4' }));
    const user = userEvent.setup();
    render(<SpeedMediaForm />);

    await user.upload(screen.getByLabelText('Arquivo de áudio ou vídeo'), fakeAudioFile());
    await user.click(screen.getByRole('button', { name: 'Aplicar' }));

    await screen.findByRole('button', { name: 'Baixar' });
    expect(document.querySelector('video')).toBeInTheDocument();
  });

  it('shows the backend error message on failure', async () => {
    enqueueSpeedMock.mockRejectedValue(new Error('O fator de velocidade deve estar entre 0.5 e 2.'));
    const user = userEvent.setup();
    render(<SpeedMediaForm />);

    await user.upload(screen.getByLabelText('Arquivo de áudio ou vídeo'), fakeAudioFile());
    await user.click(screen.getByRole('button', { name: 'Aplicar' }));

    expect(await screen.findByText('O fator de velocidade deve estar entre 0.5 e 2.')).toBeInTheDocument();
  });
});
