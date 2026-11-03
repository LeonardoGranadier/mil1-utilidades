import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { LanguageProvider } from '../../context/LanguageProvider';
import { createShortLink } from '../../services/links';
import { normalizeUrlInput } from '../../utils/normalizeUrlInput';
import { LinkShortenerForm } from './LinkShortenerForm';

vi.mock('../../services/links', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../services/links')>();
  return { ...actual, createShortLink: vi.fn() };
});

const createShortLinkMock = vi.mocked(createShortLink);

describe('LinkShortenerForm', () => {
  afterEach(() => {
    createShortLinkMock.mockReset();
    localStorage.clear();
  });

  it('creates a short link and shows the result', async () => {
    createShortLinkMock.mockResolvedValue({
      code: 'abc1234',
      originalUrl: 'https://example.com',
      createdAt: new Date().toISOString(),
    });
    const user = userEvent.setup();
    render(<LinkShortenerForm />);

    await user.type(screen.getByLabelText('URL para encurtar'), 'https://example.com');
    await user.click(screen.getByRole('button', { name: 'Encurtar' }));

    expect(await screen.findByRole('link')).toHaveTextContent('/links/abc1234');
    expect(createShortLinkMock).toHaveBeenCalledWith('https://example.com');
  });

  it('accepts an address without https:// (the browser used to block it) and sends it with https://', async () => {
    createShortLinkMock.mockResolvedValue({ code: 'abc1234', originalUrl: 'https://www.exemplo.com.br/a', createdAt: new Date().toISOString() });
    const user = userEvent.setup();
    render(<LinkShortenerForm />);

    await user.type(screen.getByLabelText('URL para encurtar'), '  www.exemplo.com.br/a  ');
    await user.click(screen.getByRole('button', { name: 'Encurtar' }));

    expect(await screen.findByRole('link')).toHaveTextContent('/links/abc1234');
    expect(createShortLinkMock).toHaveBeenCalledWith('https://www.exemplo.com.br/a');
  });

  it('shows the backend error message on failure', async () => {
    createShortLinkMock.mockRejectedValue(new Error('Não é possível encurtar links para endereços internos/privados.'));
    const user = userEvent.setup();
    render(<LinkShortenerForm />);

    await user.type(screen.getByLabelText('URL para encurtar'), 'http://169.254.169.254/');
    await user.click(screen.getByRole('button', { name: 'Encurtar' }));

    expect(await screen.findByText('Não é possível encurtar links para endereços internos/privados.')).toBeInTheDocument();
  });

  it('disables the button and shows a loading label while the request is in flight', async () => {
    let resolveRequest: (value: { code: string; originalUrl: string; createdAt: string }) => void;
    createShortLinkMock.mockReturnValue(
      new Promise((resolve) => {
        resolveRequest = resolve;
      }),
    );
    const user = userEvent.setup();
    render(<LinkShortenerForm />);

    await user.type(screen.getByLabelText('URL para encurtar'), 'https://example.com');
    await user.click(screen.getByRole('button', { name: 'Encurtar' }));

    const button = screen.getByRole('button', { name: 'Encurtando…' });
    expect(button).toBeDisabled();

    resolveRequest!({ code: 'abc1234', originalUrl: 'https://example.com', createdAt: new Date().toISOString() });
    await waitFor(() => expect(screen.getByRole('button', { name: 'Encurtar' })).not.toBeDisabled());
  });

  it('shows English text when the language is "en" (ADR-068)', async () => {
    createShortLinkMock.mockResolvedValue({
      code: 'abc1234',
      originalUrl: 'https://example.com',
      createdAt: new Date().toISOString(),
    });
    localStorage.setItem('mil1:language', 'en');
    const user = userEvent.setup();
    render(
      <LanguageProvider>
        <LinkShortenerForm />
      </LanguageProvider>,
    );

    expect(screen.getByRole('heading', { name: 'Link shortener' })).toBeInTheDocument();
    expect(screen.getByPlaceholderText('https://example.com/a-very-long-page-url')).toBeInTheDocument();

    await user.type(screen.getByLabelText('URL to shorten'), 'https://example.com');
    await user.click(screen.getByRole('button', { name: 'Shorten' }));

    expect(await screen.findByRole('link')).toHaveTextContent('/links/abc1234');
  });
});

describe('normalizeUrlInput', () => {
  it.each([
    ['exemplo.com', 'https://exemplo.com'],
    [' exemplo.com/a?b=1 ', 'https://exemplo.com/a?b=1'],
    ['exemplo.com:8080/x', 'https://exemplo.com:8080/x'],
    ['https://exemplo.com', 'https://exemplo.com'],
    ['HTTP://exemplo.com', 'HTTP://exemplo.com'],
    ['ftp://exemplo.com', 'ftp://exemplo.com'],
    ['', ''],
  ])('%j → %j', (input, expected) => {
    expect(normalizeUrlInput(input)).toBe(expected);
  });
});
