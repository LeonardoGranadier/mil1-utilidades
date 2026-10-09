import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { LanguageProvider } from '../../context/LanguageProvider';
import { enqueueMediaDownload, getMediaDownloadSites, getMediaDownloadStatus } from '../../services/mediaDownload';
import { DownloadFromUrlForm } from './DownloadFromUrlForm';

vi.mock('../../services/mediaDownload', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../services/mediaDownload')>();
  return { ...actual, enqueueMediaDownload: vi.fn(), getMediaDownloadSites: vi.fn(), getMediaDownloadStatus: vi.fn() };
});

const enqueueMock = vi.mocked(enqueueMediaDownload);
const sitesMock = vi.mocked(getMediaDownloadSites);
const statusMock = vi.mocked(getMediaDownloadStatus);

const JOB_ID = '564ca6f1-2a65-448e-bafa-92e740fdf787';
const ARCHIVE_URL = 'https://archive.org/details/BigBuckBunny_124';

describe('DownloadFromUrlForm', () => {
  beforeEach(() => {
    sitesMock.mockResolvedValue({ domains: ['archive.org', 'wikimedia.org'] });
  });

  afterEach(() => {
    enqueueMock.mockReset();
    sitesMock.mockReset();
    statusMock.mockReset();
    localStorage.clear();
  });

  it('shows the supported sites fetched from the server', async () => {
    render(<DownloadFromUrlForm />);

    expect(await screen.findByText('Sites aceitos: archive.org, wikimedia.org.')).toBeInTheDocument();
  });

  it('falls back to a fixed list when the sites request fails', async () => {
    sitesMock.mockRejectedValue(new Error('503'));
    render(<DownloadFromUrlForm />);

    expect(await screen.findByText('Sites aceitos: Internet Archive e Wikimedia Commons.')).toBeInTheDocument();
  });

  it('enqueues, shows progress, and offers a direct link to the result (no Blob)', async () => {
    enqueueMock.mockResolvedValue({ jobId: JOB_ID });
    statusMock.mockResolvedValueOnce({ status: 'processing', progress: 42 }).mockResolvedValue({ status: 'completed', progress: 100 });
    const user = userEvent.setup();
    render(<DownloadFromUrlForm />);

    await user.type(screen.getByLabelText('Link do vídeo'), ARCHIVE_URL);
    await user.selectOptions(screen.getByLabelText('Qualidade máxima'), '720');
    await user.click(screen.getByRole('button', { name: 'Baixar' }));

    expect(await screen.findByText('Baixando no servidor: 42%')).toBeInTheDocument();

    const link = await screen.findByRole('link', { name: 'Salvar arquivo' }, { timeout: 4000 });
    expect(link).toHaveAttribute('href', `${import.meta.env.VITE_API_URL}/media/download-url/${JOB_ID}/result`);
    expect(enqueueMock).toHaveBeenCalledWith(ARCHIVE_URL, 'video', '720');
  });

  it('sends no quality for "best" and none at all for audio (quality select hidden)', async () => {
    enqueueMock.mockResolvedValue({ jobId: JOB_ID });
    statusMock.mockResolvedValue({ status: 'completed', progress: 100 });
    const user = userEvent.setup();
    render(<DownloadFromUrlForm />);

    await user.type(screen.getByLabelText('Link do vídeo'), ARCHIVE_URL);
    await user.click(screen.getByLabelText('Só o áudio (MP3)'));
    expect(screen.queryByLabelText('Qualidade máxima')).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Baixar' }));

    await screen.findByRole('link', { name: 'Salvar arquivo' });
    expect(enqueueMock).toHaveBeenCalledWith(ARCHIVE_URL, 'audio', undefined);
  });

  it('shows the backend message when the site is not supported', async () => {
    enqueueMock.mockRejectedValue(new Error('Site não suportado. Sites aceitos: archive.org, wikimedia.org.'));
    const user = userEvent.setup();
    render(<DownloadFromUrlForm />);

    await user.type(screen.getByLabelText('Link do vídeo'), 'https://www.youtube.com/watch?v=x');
    await user.click(screen.getByRole('button', { name: 'Baixar' }));

    expect(await screen.findByText('Site não suportado. Sites aceitos: archive.org, wikimedia.org.')).toBeInTheDocument();
    expect(statusMock).not.toHaveBeenCalled();
  });

  it('shows the failure message from the job (e.g. file too large)', async () => {
    enqueueMock.mockResolvedValue({ jobId: JOB_ID });
    statusMock.mockResolvedValue({ status: 'failed', message: 'O arquivo ultrapassa o limite de 500 MB ou não pôde ser baixado.' });
    const user = userEvent.setup();
    render(<DownloadFromUrlForm />);

    await user.type(screen.getByLabelText('Link do vídeo'), ARCHIVE_URL);
    await user.click(screen.getByRole('button', { name: 'Baixar' }));

    expect(await screen.findByText('O arquivo ultrapassa o limite de 500 MB ou não pôde ser baixado.')).toBeInTheDocument();
    await waitFor(() => expect(screen.getByRole('button', { name: 'Baixar' })).not.toBeDisabled());
  });

  it('shows English text when the language is "en"', async () => {
    localStorage.setItem('mil1:language', 'en');
    enqueueMock.mockResolvedValue({ jobId: JOB_ID });
    statusMock.mockResolvedValue({ status: 'completed', progress: 100 });
    const user = userEvent.setup();
    render(
      <LanguageProvider>
        <DownloadFromUrlForm />
      </LanguageProvider>,
    );

    expect(screen.getByRole('heading', { name: 'Download video from link' })).toBeInTheDocument();
    expect(await screen.findByText('Supported sites: archive.org, wikimedia.org.')).toBeInTheDocument();

    await user.type(screen.getByLabelText('Video link'), ARCHIVE_URL);
    await user.click(screen.getByRole('button', { name: 'Download' }));

    expect(await screen.findByRole('link', { name: 'Save file' })).toBeInTheDocument();
  });
});
