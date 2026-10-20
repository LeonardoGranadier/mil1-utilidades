import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { enqueueTranscription, getTranscriptionJobStatus } from '../../services/audio';
import { TranscribeAudioForm } from './TranscribeAudioForm';

vi.mock('../../services/audio', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../services/audio')>();
  return { ...actual, enqueueTranscription: vi.fn(), getTranscriptionJobStatus: vi.fn() };
});

const enqueueTranscriptionMock = vi.mocked(enqueueTranscription);
const getTranscriptionJobStatusMock = vi.mocked(getTranscriptionJobStatus);

function fakeAudioFile(): File {
  return new File(['fake-wav-bytes'], 'audio.wav', { type: 'audio/wav' });
}

// Só o `size` importa para a checagem do formulário — evita alocar 26 MB.
function oversizedAudioFile(): File {
  const file = fakeAudioFile();
  Object.defineProperty(file, 'size', { value: 26 * 1024 * 1024 });
  return file;
}

describe('TranscribeAudioForm', () => {
  afterEach(() => {
    enqueueTranscriptionMock.mockReset();
    getTranscriptionJobStatusMock.mockReset();
  });

  it('enqueues, polls once, and shows the text once the job is already completed', async () => {
    enqueueTranscriptionMock.mockResolvedValue({ jobId: 'job-1' });
    getTranscriptionJobStatusMock.mockResolvedValue({ status: 'completed', text: 'texto transcrito' });
    const user = userEvent.setup();
    render(<TranscribeAudioForm />);

    await user.upload(screen.getByLabelText('Arquivo de áudio'), fakeAudioFile());
    await user.click(screen.getByRole('button', { name: 'Transcrever' }));

    expect(await screen.findByDisplayValue('texto transcrito')).toBeInTheDocument();
    expect(enqueueTranscriptionMock).toHaveBeenCalledWith(expect.any(File), undefined);
    expect(getTranscriptionJobStatusMock).toHaveBeenCalledWith('job-1');
  });

  it('sends the language field when filled in', async () => {
    enqueueTranscriptionMock.mockResolvedValue({ jobId: 'job-1' });
    getTranscriptionJobStatusMock.mockResolvedValue({ status: 'completed', text: 'texto' });
    const user = userEvent.setup();
    render(<TranscribeAudioForm />);

    await user.upload(screen.getByLabelText('Arquivo de áudio'), fakeAudioFile());
    await user.type(screen.getByLabelText('Idioma (opcional)'), 'pt');
    await user.click(screen.getByRole('button', { name: 'Transcrever' }));

    await screen.findByDisplayValue('texto');
    expect(enqueueTranscriptionMock).toHaveBeenCalledWith(expect.any(File), 'pt');
  });

  it('shows the backend error message when the job fails', async () => {
    enqueueTranscriptionMock.mockResolvedValue({ jobId: 'job-1' });
    getTranscriptionJobStatusMock.mockResolvedValue({
      status: 'failed',
      message: 'Não foi possível transcrever este áudio. Verifique se o arquivo não está corrompido.',
    });
    const user = userEvent.setup();
    render(<TranscribeAudioForm />);

    await user.upload(screen.getByLabelText('Arquivo de áudio'), fakeAudioFile());
    await user.click(screen.getByRole('button', { name: 'Transcrever' }));

    expect(
      await screen.findByText('Não foi possível transcrever este áudio. Verifique se o arquivo não está corrompido.'),
    ).toBeInTheDocument();
  });

  it('shows the error message if enqueueing itself fails (e.g. spoofed file)', async () => {
    enqueueTranscriptionMock.mockRejectedValue(new Error('Arquivo não reconhecido como um áudio válido.'));
    const user = userEvent.setup();
    render(<TranscribeAudioForm />);

    await user.upload(screen.getByLabelText('Arquivo de áudio'), fakeAudioFile());
    await user.click(screen.getByRole('button', { name: 'Transcrever' }));

    expect(await screen.findByText('Arquivo não reconhecido como um áudio válido.')).toBeInTheDocument();
    expect(getTranscriptionJobStatusMock).not.toHaveBeenCalled();
  });

  it(
    'keeps polling ("Transcrevendo…") through queued/processing until it reaches a terminal state',
    async () => {
      // Timers reais, de propósito: misturar userEvent com fake timers travou
      // o teste (delays internos do userEvent não avançam sozinhos junto com
      // o setTimeout do componente). Com o intervalo real do componente
      // (1.5s) e 2 esperas, o teste leva alguns segundos — aceitável, e mais
      // robusto do que brigar com fake timers para um ganho de precisão que
      // este teste não precisa (o valor de POLL_INTERVAL_MS em si não é o
      // que está sendo verificado, e sim que o polling continua até um
      // status terminal).
      const user = userEvent.setup();

      enqueueTranscriptionMock.mockResolvedValue({ jobId: 'job-1' });
      getTranscriptionJobStatusMock
        .mockResolvedValueOnce({ status: 'queued' })
        .mockResolvedValueOnce({ status: 'processing' })
        .mockResolvedValueOnce({ status: 'completed', text: 'texto depois de 3 consultas' });

      render(<TranscribeAudioForm />);

      await user.upload(screen.getByLabelText('Arquivo de áudio'), fakeAudioFile());
      await user.click(screen.getByRole('button', { name: 'Transcrever' }));

      // 1ª consulta roda na hora (useEffect): "queued".
      expect(await screen.findByRole('button', { name: 'Transcrevendo…' })).toBeInTheDocument();
      expect(getTranscriptionJobStatusMock).toHaveBeenCalledTimes(1);

      // 2ª consulta (depois de ~1.5s): "processing", ainda não termina.
      await vi.waitFor(() => expect(getTranscriptionJobStatusMock).toHaveBeenCalledTimes(2), { timeout: 3000 });
      expect(screen.getByRole('button', { name: 'Transcrevendo…' })).toBeInTheDocument();

      // 3ª consulta (mais ~1.5s): "completed" — para de fazer polling e mostra o texto.
      expect(await screen.findByDisplayValue('texto depois de 3 consultas', undefined, { timeout: 3000 })).toBeInTheDocument();
      expect(getTranscriptionJobStatusMock).toHaveBeenCalledTimes(3);
    },
    10_000,
  );

  it('recusa antes de enviar um áudio acima de 25 MB (limite da transcrição, ADR-078)', async () => {
    const user = userEvent.setup();
    render(<TranscribeAudioForm />);

    await user.upload(screen.getByLabelText('Arquivo de áudio'), oversizedAudioFile());
    await user.click(screen.getByRole('button', { name: 'Transcrever' }));

    expect(await screen.findByText(/passa de 25 MB/)).toBeInTheDocument();
    expect(enqueueTranscriptionMock).not.toHaveBeenCalled();
  });
});
