import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { extractAudioFromVideo } from '../../services/video';
import { ExtractAudioForm } from './ExtractAudioForm';

vi.mock('../../services/video', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../services/video')>();
  return { ...actual, extractAudioFromVideo: vi.fn() };
});

const extractAudioFromVideoMock = vi.mocked(extractAudioFromVideo);

function fakeVideoFile(): File {
  return new File(['fake-mp4-bytes'], 'video.mp4', { type: 'video/mp4' });
}

describe('ExtractAudioForm', () => {
  afterEach(() => {
    extractAudioFromVideoMock.mockReset();
  });

  it('extracts audio from a video and shows an audio player for the result', async () => {
    extractAudioFromVideoMock.mockResolvedValue(new Blob(['fake-mp3'], { type: 'audio/mpeg' }));
    const user = userEvent.setup();
    render(<ExtractAudioForm />);

    await user.upload(screen.getByLabelText('Arquivo de vídeo'), fakeVideoFile());
    await user.click(screen.getByRole('button', { name: 'Extrair áudio' }));

    expect(await screen.findByRole('button', { name: 'Baixar MP3' })).toBeInTheDocument();
    expect(extractAudioFromVideoMock).toHaveBeenCalledTimes(1);
  });

  it('shows the backend error message on failure', async () => {
    extractAudioFromVideoMock.mockRejectedValue(new Error('Não foi possível extrair o áudio deste vídeo.'));
    const user = userEvent.setup();
    render(<ExtractAudioForm />);

    await user.upload(screen.getByLabelText('Arquivo de vídeo'), fakeVideoFile());
    await user.click(screen.getByRole('button', { name: 'Extrair áudio' }));

    expect(await screen.findByText('Não foi possível extrair o áudio deste vídeo.')).toBeInTheDocument();
  });
});
