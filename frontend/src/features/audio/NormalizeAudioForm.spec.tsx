import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { enqueueNormalize, getNormalizeJobStatus, getNormalizeResult } from '../../services/audio';
import { NormalizeAudioForm } from './NormalizeAudioForm';

vi.mock('../../services/audio', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../services/audio')>();
  return { ...actual, enqueueNormalize: vi.fn(), getNormalizeJobStatus: vi.fn(), getNormalizeResult: vi.fn() };
});

const enqueueNormalizeMock = vi.mocked(enqueueNormalize);
const getNormalizeJobStatusMock = vi.mocked(getNormalizeJobStatus);
const getNormalizeResultMock = vi.mocked(getNormalizeResult);

function fakeAudioFile(): File {
  return new File(['fake-audio'], 'audio.wav', { type: 'audio/wav' });
}

describe('NormalizeAudioForm', () => {
  afterEach(() => {
    enqueueNormalizeMock.mockReset();
    getNormalizeJobStatusMock.mockReset();
    getNormalizeResultMock.mockReset();
  });

  it('enqueues, polls, and renders an audio preview with a download button', async () => {
    enqueueNormalizeMock.mockResolvedValue({ jobId: 'job-1' });
    getNormalizeJobStatusMock.mockResolvedValue({ status: 'completed' });
    getNormalizeResultMock.mockResolvedValue(new Blob(['fake-mp3'], { type: 'audio/mpeg' }));
    const user = userEvent.setup();
    render(<NormalizeAudioForm />);

    await user.upload(screen.getByLabelText('Arquivo de áudio'), fakeAudioFile());
    await user.click(screen.getByRole('button', { name: 'Normalizar' }));

    expect(enqueueNormalizeMock).toHaveBeenCalledWith(expect.any(File));
    expect(await screen.findByRole('button', { name: 'Baixar' })).toBeInTheDocument();
    expect(document.querySelector('audio')).toBeInTheDocument();
  });

  it('shows the backend error message on failure', async () => {
    enqueueNormalizeMock.mockRejectedValue(new Error('Arquivo de áudio inválido.'));
    const user = userEvent.setup();
    render(<NormalizeAudioForm />);

    await user.upload(screen.getByLabelText('Arquivo de áudio'), fakeAudioFile());
    await user.click(screen.getByRole('button', { name: 'Normalizar' }));

    expect(await screen.findByText('Arquivo de áudio inválido.')).toBeInTheDocument();
  });
});
