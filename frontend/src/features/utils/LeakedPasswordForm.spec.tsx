import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { LanguageProvider } from '../../context/LanguageProvider';
import { getPasswordLeakCount } from '../../services/publicData';
import { LeakedPasswordForm } from './LeakedPasswordForm';

vi.mock('../../services/publicData', () => ({ getPasswordLeakCount: vi.fn() }));
const leakCountMock = vi.mocked(getPasswordLeakCount);

describe('LeakedPasswordForm', () => {
  afterEach(() => {
    leakCountMock.mockReset();
    localStorage.clear();
  });

  it('warns about a leaked password', async () => {
    leakCountMock.mockResolvedValue(1234);
    const user = userEvent.setup();
    render(<LeakedPasswordForm />);

    await user.type(screen.getByLabelText('Senha'), '123456');
    await user.click(screen.getByRole('button', { name: 'Verificar' }));

    expect(await screen.findByText(/já vazou: aparece 1\.234 vezes/)).toBeInTheDocument();
  });

  it('says a clean password is not necessarily strong, and hides the result on edit', async () => {
    leakCountMock.mockResolvedValue(0);
    const user = userEvent.setup();
    render(<LeakedPasswordForm />);

    await user.type(screen.getByLabelText('Senha'), 'abc');
    await user.click(screen.getByRole('button', { name: 'Verificar' }));
    expect(await screen.findByText(/não aparece nos vazamentos/)).toBeInTheDocument();
    expect(screen.getByText(/não quer dizer que ela seja forte/)).toBeInTheDocument();

    await user.type(screen.getByLabelText('Senha'), 'd');
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('ignores the answer for a password that was edited meanwhile', async () => {
    let answer: (count: number) => void = () => {};
    leakCountMock.mockReturnValue(new Promise((resolve) => (answer = resolve)));
    const user = userEvent.setup();
    render(<LeakedPasswordForm />);

    await user.type(screen.getByLabelText('Senha'), 'abc');
    await user.click(screen.getByRole('button', { name: 'Verificar' }));
    await user.type(screen.getByLabelText('Senha'), 'd');
    answer(0);

    await expect(screen.findByRole('status', undefined, { timeout: 200 })).rejects.toThrow();
  });

  it('never claims the password is safe when the check fails, in English', async () => {
    localStorage.setItem('mil1:language', 'en');
    leakCountMock.mockRejectedValue(new Error('HTTP 503'));
    const user = userEvent.setup();
    render(
      <LanguageProvider>
        <LeakedPasswordForm />
      </LanguageProvider>,
    );

    await user.type(screen.getByLabelText('Password'), 'abc');
    await user.click(screen.getByRole('button', { name: 'Check' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Could not check right now');
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });
});
