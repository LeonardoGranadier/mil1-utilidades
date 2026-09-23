import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { enqueueExtractFrame, getExtractFrameJobStatus, getExtractFrameResult } from '../../services/video';
import { ExtractFrameForm } from './ExtractFrameForm';

vi.mock('../../services/video', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../services/video')>();
  return { ...actual, enqueueExtractFrame: vi.fn(), getExtractFrameJobStatus: vi.fn(), getExtractFrameResult: vi.fn() };
});

const enqueueExtractFrameMock = vi.mocked(enqueueExtractFrame);
const getExtractFrameJobStatusMock = vi.mocked(getExtractFrameJobStatus);
const getExtractFrameResultMock = vi.mocked(getExtractFrameResult);

function fakeVideoFile(): File {
  return new File(['fake-video'], 'video.mp4', { type: 'video/mp4' });
}

describe('ExtractFrameForm', () => {
  afterEach(() => {
    enqueueExtractFrameMock.mockReset();
    getExtractFrameJobStatusMock.mockReset();
    getExtractFrameResultMock.mockReset();
  });

  it('defaults the timestamp to 0, enqueues, polls, and renders the frame preview', async () => {
    enqueueExtractFrameMock.mockResolvedValue({ jobId: 'job-1' });
    getExtractFrameJobStatusMock.mockResolvedValue({ status: 'completed' });
    getExtractFrameResultMock.mockResolvedValue(new Blob(['fake-png'], { type: 'image/png' }));
    const user = userEvent.setup();
    render(<ExtractFrameForm />);

    expect(screen.getByLabelText('Momento (segundos)')).toHaveValue('0');

    await user.upload(screen.getByLabelText('Arquivo de vídeo'), fakeVideoFile());
    await user.click(screen.getByRole('button', { name: 'Extrair frame' }));

    expect(enqueueExtractFrameMock).toHaveBeenCalledWith(expect.any(File), '0');
    expect(await screen.findByRole('button', { name: 'Baixar' })).toBeInTheDocument();
    expect(screen.getByAltText('Frame extraído do vídeo')).toBeInTheDocument();
  });

  it('shows the backend error message on failure', async () => {
    enqueueExtractFrameMock.mockRejectedValue(new Error('Momento fora do intervalo do vídeo.'));
    const user = userEvent.setup();
    render(<ExtractFrameForm />);

    await user.upload(screen.getByLabelText('Arquivo de vídeo'), fakeVideoFile());
    await user.click(screen.getByRole('button', { name: 'Extrair frame' }));

    expect(await screen.findByText('Momento fora do intervalo do vídeo.')).toBeInTheDocument();
  });
});
