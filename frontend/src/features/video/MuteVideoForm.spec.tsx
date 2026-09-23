import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { enqueueMute, getMuteJobStatus, getMuteResult } from '../../services/video';
import { MuteVideoForm } from './MuteVideoForm';

vi.mock('../../services/video', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../services/video')>();
  return { ...actual, enqueueMute: vi.fn(), getMuteJobStatus: vi.fn(), getMuteResult: vi.fn() };
});

const enqueueMuteMock = vi.mocked(enqueueMute);
const getMuteJobStatusMock = vi.mocked(getMuteJobStatus);
const getMuteResultMock = vi.mocked(getMuteResult);

function fakeVideoFile(): File {
  return new File(['fake-video'], 'video.mp4', { type: 'video/mp4' });
}

describe('MuteVideoForm', () => {
  afterEach(() => {
    enqueueMuteMock.mockReset();
    getMuteJobStatusMock.mockReset();
    getMuteResultMock.mockReset();
  });

  it('enqueues, polls, and renders a video preview with a download button', async () => {
    enqueueMuteMock.mockResolvedValue({ jobId: 'job-1' });
    getMuteJobStatusMock.mockResolvedValue({ status: 'completed' });
    getMuteResultMock.mockResolvedValue(new Blob(['fake-mp4'], { type: 'video/mp4' }));
    const user = userEvent.setup();
    render(<MuteVideoForm />);

    await user.upload(screen.getByLabelText('Arquivo de vídeo'), fakeVideoFile());
    await user.click(screen.getByRole('button', { name: 'Remover áudio' }));

    expect(enqueueMuteMock).toHaveBeenCalledWith(expect.any(File));
    expect(await screen.findByRole('button', { name: 'Baixar' })).toBeInTheDocument();
    expect(document.querySelector('video')).toBeInTheDocument();
  });

  it('shows the backend error message on failure', async () => {
    enqueueMuteMock.mockRejectedValue(new Error('Arquivo de vídeo inválido.'));
    const user = userEvent.setup();
    render(<MuteVideoForm />);

    await user.upload(screen.getByLabelText('Arquivo de vídeo'), fakeVideoFile());
    await user.click(screen.getByRole('button', { name: 'Remover áudio' }));

    expect(await screen.findByText('Arquivo de vídeo inválido.')).toBeInTheDocument();
  });
});
