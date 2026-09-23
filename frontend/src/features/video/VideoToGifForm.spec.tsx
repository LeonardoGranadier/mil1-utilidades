import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { enqueueToGif, getToGifJobStatus, getToGifResult } from '../../services/video';
import { VideoToGifForm } from './VideoToGifForm';

vi.mock('../../services/video', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../services/video')>();
  return { ...actual, enqueueToGif: vi.fn(), getToGifJobStatus: vi.fn(), getToGifResult: vi.fn() };
});

const enqueueToGifMock = vi.mocked(enqueueToGif);
const getToGifJobStatusMock = vi.mocked(getToGifJobStatus);
const getToGifResultMock = vi.mocked(getToGifResult);

function fakeVideoFile(): File {
  return new File(['fake-video'], 'video.mp4', { type: 'video/mp4' });
}

describe('VideoToGifForm', () => {
  afterEach(() => {
    enqueueToGifMock.mockReset();
    getToGifJobStatusMock.mockReset();
    getToGifResultMock.mockReset();
  });

  it('enqueues, polls, and renders the GIF preview with a download button', async () => {
    enqueueToGifMock.mockResolvedValue({ jobId: 'job-1' });
    getToGifJobStatusMock.mockResolvedValue({ status: 'completed' });
    getToGifResultMock.mockResolvedValue(new Blob(['fake-gif'], { type: 'image/gif' }));
    const user = userEvent.setup();
    render(<VideoToGifForm />);

    await user.upload(screen.getByLabelText('Arquivo de vídeo'), fakeVideoFile());
    await user.click(screen.getByRole('button', { name: 'Converter' }));

    expect(enqueueToGifMock).toHaveBeenCalledWith(expect.any(File));
    expect(await screen.findByRole('button', { name: 'Baixar' })).toBeInTheDocument();
    expect(screen.getByAltText('GIF gerado a partir do vídeo')).toBeInTheDocument();
  });

  it('shows the backend error message on failure', async () => {
    enqueueToGifMock.mockRejectedValue(new Error('Arquivo de vídeo inválido.'));
    const user = userEvent.setup();
    render(<VideoToGifForm />);

    await user.upload(screen.getByLabelText('Arquivo de vídeo'), fakeVideoFile());
    await user.click(screen.getByRole('button', { name: 'Converter' }));

    expect(await screen.findByText('Arquivo de vídeo inválido.')).toBeInTheDocument();
  });
});
