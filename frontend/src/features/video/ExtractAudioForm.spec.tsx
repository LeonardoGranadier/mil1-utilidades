import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { enqueueExtractAudioFromVideo, getExtractAudioJobStatus, getExtractAudioResult } from '../../services/video';
import { ExtractAudioForm } from './ExtractAudioForm';

vi.mock('../../services/video', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../services/video')>();
  return { ...actual, enqueueExtractAudioFromVideo: vi.fn(), getExtractAudioJobStatus: vi.fn(), getExtractAudioResult: vi.fn() };
});

const enqueueExtractAudioFromVideoMock = vi.mocked(enqueueExtractAudioFromVideo);
const getExtractAudioJobStatusMock = vi.mocked(getExtractAudioJobStatus);
const getExtractAudioResultMock = vi.mocked(getExtractAudioResult);

function fakeVideoFile(): File {
  return new File(['fake-mp4-bytes'], 'video.mp4', { type: 'video/mp4' });
}

describe('ExtractAudioForm', () => {
  afterEach(() => {
    enqueueExtractAudioFromVideoMock.mockReset();
    getExtractAudioJobStatusMock.mockReset();
    getExtractAudioResultMock.mockReset();
  });

  it('enqueues, polls, and shows an audio player once the result is downloaded', async () => {
    enqueueExtractAudioFromVideoMock.mockResolvedValue({ jobId: 'job-1' });
    getExtractAudioJobStatusMock.mockResolvedValue({ status: 'completed' });
    getExtractAudioResultMock.mockResolvedValue(new Blob(['fake-mp3'], { type: 'audio/mpeg' }));
    const user = userEvent.setup();
    render(<ExtractAudioForm />);

    await user.upload(screen.getByLabelText('Arquivo de vídeo'), fakeVideoFile());
    await user.click(screen.getByRole('button', { name: 'Extrair áudio' }));

    expect(await screen.findByRole('button', { name: 'Baixar MP3' })).toBeInTheDocument();
    expect(enqueueExtractAudioFromVideoMock).toHaveBeenCalledTimes(1);
    expect(getExtractAudioJobStatusMock).toHaveBeenCalledWith('job-1');
    expect(getExtractAudioResultMock).toHaveBeenCalledWith('job-1');
  });

  it('shows the backend error message if enqueueing fails', async () => {
    enqueueExtractAudioFromVideoMock.mockRejectedValue(new Error('Não foi possível extrair o áudio deste vídeo.'));
    const user = userEvent.setup();
    render(<ExtractAudioForm />);

    await user.upload(screen.getByLabelText('Arquivo de vídeo'), fakeVideoFile());
    await user.click(screen.getByRole('button', { name: 'Extrair áudio' }));

    expect(await screen.findByText('Não foi possível extrair o áudio deste vídeo.')).toBeInTheDocument();
  });

  it('shows the backend error message when the job fails', async () => {
    enqueueExtractAudioFromVideoMock.mockResolvedValue({ jobId: 'job-1' });
    getExtractAudioJobStatusMock.mockResolvedValue({
      status: 'failed',
      message: 'Não foi possível extrair o áudio deste vídeo.',
    });
    const user = userEvent.setup();
    render(<ExtractAudioForm />);

    await user.upload(screen.getByLabelText('Arquivo de vídeo'), fakeVideoFile());
    await user.click(screen.getByRole('button', { name: 'Extrair áudio' }));

    expect(await screen.findByText('Não foi possível extrair o áudio deste vídeo.')).toBeInTheDocument();
  });
});
