import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { enqueueMerge, getMergeJobStatus, getMergeResult } from '../../services/video';
import { MergeMediaForm } from './MergeMediaForm';

vi.mock('../../services/video', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../services/video')>();
  return { ...actual, enqueueMerge: vi.fn(), getMergeJobStatus: vi.fn(), getMergeResult: vi.fn() };
});

const enqueueMergeMock = vi.mocked(enqueueMerge);
const getMergeJobStatusMock = vi.mocked(getMergeJobStatus);
const getMergeResultMock = vi.mocked(getMergeResult);

function fakeFile(name: string): File {
  return new File(['fake'], name, { type: 'audio/wav' });
}

describe('MergeMediaForm', () => {
  afterEach(() => {
    enqueueMergeMock.mockReset();
    getMergeJobStatusMock.mockReset();
    getMergeResultMock.mockReset();
  });

  it('disables the submit button with fewer than 2 files and shows a hint', async () => {
    const user = userEvent.setup();
    render(<MergeMediaForm />);

    await user.upload(screen.getByLabelText('Arquivos de áudio ou vídeo (pelo menos 2, todos do mesmo tipo)'), fakeFile('a.wav'));

    expect(screen.getByRole('button', { name: 'Juntar' })).toBeDisabled();
    expect(screen.getByText('Selecione pelo menos 2 arquivos, todos do mesmo tipo (só áudios, ou só vídeos).')).toBeInTheDocument();
  });

  it('merges 2+ files, polls, and renders an audio preview', async () => {
    enqueueMergeMock.mockResolvedValue({ jobId: 'job-1' });
    getMergeJobStatusMock.mockResolvedValue({ status: 'completed' });
    getMergeResultMock.mockResolvedValue(new Blob(['fake-mp3'], { type: 'audio/mpeg' }));
    const user = userEvent.setup();
    render(<MergeMediaForm />);

    await user.upload(screen.getByLabelText('Arquivos de áudio ou vídeo (pelo menos 2, todos do mesmo tipo)'), [
      fakeFile('a.wav'),
      fakeFile('b.wav'),
    ]);
    await user.click(screen.getByRole('button', { name: 'Juntar' }));

    expect(enqueueMergeMock).toHaveBeenCalledWith([expect.any(File), expect.any(File)]);
    expect(await screen.findByRole('button', { name: 'Baixar' })).toBeInTheDocument();
    expect(document.querySelector('audio')).toBeInTheDocument();
    expect(document.querySelector('video')).not.toBeInTheDocument();
  });

  it('shows the backend error message on failure', async () => {
    enqueueMergeMock.mockRejectedValue(new Error('Todos os arquivos precisam ser do mesmo tipo.'));
    const user = userEvent.setup();
    render(<MergeMediaForm />);

    await user.upload(screen.getByLabelText('Arquivos de áudio ou vídeo (pelo menos 2, todos do mesmo tipo)'), [
      fakeFile('a.wav'),
      fakeFile('b.wav'),
    ]);
    await user.click(screen.getByRole('button', { name: 'Juntar' }));

    expect(await screen.findByText('Todos os arquivos precisam ser do mesmo tipo.')).toBeInTheDocument();
  });
});
