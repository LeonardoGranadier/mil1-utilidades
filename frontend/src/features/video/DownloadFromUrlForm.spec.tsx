import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { LanguageProvider } from '../../context/LanguageProvider';
import {
  enqueueMediaDownload,
  getMediaDownloadInfo,
  getMediaDownloadSites,
  getMediaDownloadStatus,
  type MediaInfo,
} from '../../services/mediaDownload';
import { DownloadFromUrlForm } from './DownloadFromUrlForm';

vi.mock('../../services/mediaDownload', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../services/mediaDownload')>();
  return {
    ...actual,
    enqueueMediaDownload: vi.fn(),
    getMediaDownloadInfo: vi.fn(),
    getMediaDownloadSites: vi.fn(),
    getMediaDownloadStatus: vi.fn(),
  };
});

const enqueueMock = vi.mocked(enqueueMediaDownload);
const infoMock = vi.mocked(getMediaDownloadInfo);
const sitesMock = vi.mocked(getMediaDownloadSites);
const statusMock = vi.mocked(getMediaDownloadStatus);

const JOB_ID = '564ca6f1-2a65-448e-bafa-92e740fdf787';
const ARCHIVE_URL = 'https://archive.org/details/BigBuckBunny_124';

const ARCHIVE_INFO: MediaInfo = {
  title: 'Big Buck Bunny',
  uploader: 'jake@archive.org',
  duration: 596.46,
  thumbnail: 'https://archive.org/download/BigBuckBunny_124/thumb.jpg',
  availableHeights: [300, 360, 720],
};

async function readLink(user: ReturnType<typeof userEvent.setup>, url = ARCHIVE_URL) {
  await user.type(screen.getByLabelText('Link do vídeo'), url);
  await user.click(screen.getByRole('button', { name: 'Ver opções' }));
}

describe('DownloadFromUrlForm', () => {
  beforeEach(() => {
    sitesMock.mockResolvedValue({ domains: ['archive.org', 'wikimedia.org'] });
    infoMock.mockResolvedValue(ARCHIVE_INFO);
  });

  afterEach(() => {
    enqueueMock.mockReset();
    infoMock.mockReset();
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

  it('reads the link and shows title, uploader, duration, thumbnail and the real resolutions (highest first)', async () => {
    const user = userEvent.setup();
    render(<DownloadFromUrlForm />);

    await readLink(user);

    expect(await screen.findByText('Big Buck Bunny')).toBeInTheDocument();
    expect(screen.getByText('jake@archive.org · 09:56')).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Miniatura do vídeo' })).toHaveAttribute('src', ARCHIVE_INFO.thumbnail);
    const options = screen.getAllByRole('option').map((option) => option.textContent);
    expect(options).toEqual(['720p', '360p', '300p']);
    expect(screen.getByLabelText('Resolução')).toHaveValue('720');
    expect(infoMock).toHaveBeenCalledWith(ARCHIVE_URL);
  });

  it('downloads at the exact chosen resolution, shows progress, and offers a direct link (no Blob)', async () => {
    enqueueMock.mockResolvedValue({ jobId: JOB_ID });
    statusMock.mockResolvedValueOnce({ status: 'processing', progress: 42 }).mockResolvedValue({ status: 'completed', progress: 100 });
    const user = userEvent.setup();
    render(<DownloadFromUrlForm />);

    await readLink(user);
    await user.selectOptions(await screen.findByLabelText('Resolução'), '360');
    await user.click(screen.getByRole('button', { name: 'Baixar' }));

    expect(await screen.findByText('Baixando no servidor: 42%')).toBeInTheDocument();
    const link = await screen.findByRole('link', { name: 'Salvar arquivo' }, { timeout: 4000 });
    expect(link).toHaveAttribute('href', `${import.meta.env.VITE_API_URL}/media/download-url/${JOB_ID}/result`);
    expect(enqueueMock).toHaveBeenCalledWith(ARCHIVE_URL, 'video', 360);
  });

  it('sends no resolution for audio and hides the resolution select', async () => {
    enqueueMock.mockResolvedValue({ jobId: JOB_ID });
    statusMock.mockResolvedValue({ status: 'completed', progress: 100 });
    const user = userEvent.setup();
    render(<DownloadFromUrlForm />);

    await readLink(user);
    await user.click(await screen.findByLabelText('Só o áudio (MP3)'));
    expect(screen.queryByLabelText('Resolução')).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Baixar' }));

    await screen.findByRole('link', { name: 'Salvar arquivo' });
    expect(enqueueMock).toHaveBeenCalledWith(ARCHIVE_URL, 'audio', undefined);
  });

  it('falls back to audio only when the link has no video resolution', async () => {
    infoMock.mockResolvedValue({ ...ARCHIVE_INFO, thumbnail: null, availableHeights: [] });
    const user = userEvent.setup();
    render(<DownloadFromUrlForm />);

    await readLink(user);

    expect(await screen.findByText('Este link não tem versão de vídeo até 1080p. Dá para baixar só o áudio.')).toBeInTheDocument();
    expect(screen.getByLabelText('Vídeo (com som)')).toBeDisabled();
    expect(screen.getByLabelText('Só o áudio (MP3)')).toBeChecked();
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
  });

  it('shows the backend message when the site is not supported, without enqueuing', async () => {
    infoMock.mockRejectedValue(new Error('Site não suportado. Sites aceitos: archive.org, wikimedia.org.'));
    const user = userEvent.setup();
    render(<DownloadFromUrlForm />);

    await readLink(user, 'https://www.youtube.com/watch?v=x');

    expect(await screen.findByText('Site não suportado. Sites aceitos: archive.org, wikimedia.org.')).toBeInTheDocument();
    expect(enqueueMock).not.toHaveBeenCalled();
  });

  it('clears the options when the link changes', async () => {
    const user = userEvent.setup();
    render(<DownloadFromUrlForm />);

    await readLink(user);
    await screen.findByText('Big Buck Bunny');
    await user.type(screen.getByLabelText('Link do vídeo'), 'x');

    expect(screen.queryByText('Big Buck Bunny')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Ver opções' })).toBeInTheDocument();
  });

  it('shows the failure message from the job (e.g. file too large)', async () => {
    enqueueMock.mockResolvedValue({ jobId: JOB_ID });
    statusMock.mockResolvedValue({ status: 'failed', message: 'O arquivo ultrapassa o limite de 500 MB.' });
    const user = userEvent.setup();
    render(<DownloadFromUrlForm />);

    await readLink(user);
    await user.click(await screen.findByRole('button', { name: 'Baixar' }));

    expect(await screen.findByText('O arquivo ultrapassa o limite de 500 MB.')).toBeInTheDocument();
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
    await user.click(screen.getByRole('button', { name: 'See options' }));
    expect(await screen.findByLabelText('Resolution')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Download' }));

    expect(await screen.findByRole('link', { name: 'Save file' })).toBeInTheDocument();
  });
});
