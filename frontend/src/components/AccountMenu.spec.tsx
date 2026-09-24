import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AccountMenu } from './AccountMenu';

const FAKE_USER = { id: 1, name: 'Ana Silva', email: 'ana@example.com', avatarUrl: null };

describe('AccountMenu', () => {
  it('renders nothing meaningful while loading', () => {
    render(<AccountMenu user={null} loading={true} loginUrl="/auth/google" onLogout={vi.fn()} onDeleteAccount={vi.fn()} />);

    expect(screen.queryByRole('link', { name: 'Entrar com Google' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('shows a login link when nobody is logged in', () => {
    render(<AccountMenu user={null} loading={false} loginUrl="/auth/google" onLogout={vi.fn()} onDeleteAccount={vi.fn()} />);

    const link = screen.getByRole('link', { name: 'Entrar com Google' });
    expect(link).toHaveAttribute('href', '/auth/google');
  });

  it('shows an avatar fallback with the first letter of the name when logged in', () => {
    render(<AccountMenu user={FAKE_USER} loading={false} loginUrl="/auth/google" onLogout={vi.fn()} onDeleteAccount={vi.fn()} />);

    expect(screen.getByText('A')).toBeInTheDocument();
  });

  it('opens the menu and shows name/email', async () => {
    const user = userEvent.setup();
    render(<AccountMenu user={FAKE_USER} loading={false} loginUrl="/auth/google" onLogout={vi.fn()} onDeleteAccount={vi.fn()} />);

    await user.click(screen.getByRole('button', { name: 'Conta de Ana Silva' }));

    expect(screen.getByText('Ana Silva')).toBeInTheDocument();
    expect(screen.getByText('ana@example.com')).toBeInTheDocument();
  });

  it('calls onLogout when "Sair" is clicked', async () => {
    const onLogout = vi.fn();
    const user = userEvent.setup();
    render(<AccountMenu user={FAKE_USER} loading={false} loginUrl="/auth/google" onLogout={onLogout} onDeleteAccount={vi.fn()} />);

    await user.click(screen.getByRole('button', { name: 'Conta de Ana Silva' }));
    await user.click(screen.getByRole('button', { name: 'Sair' }));

    expect(onLogout).toHaveBeenCalled();
  });

  it('asks for confirmation before deleting the account, and does nothing if declined', async () => {
    const onDeleteAccount = vi.fn();
    const confirmSpy = vi.spyOn(window, 'confirm').mockReturnValue(false);
    const user = userEvent.setup();
    render(<AccountMenu user={FAKE_USER} loading={false} loginUrl="/auth/google" onLogout={vi.fn()} onDeleteAccount={onDeleteAccount} />);

    await user.click(screen.getByRole('button', { name: 'Conta de Ana Silva' }));
    await user.click(screen.getByRole('button', { name: 'Excluir conta' }));

    expect(confirmSpy).toHaveBeenCalled();
    expect(onDeleteAccount).not.toHaveBeenCalled();
    confirmSpy.mockRestore();
  });

  it('deletes the account when confirmed', async () => {
    const onDeleteAccount = vi.fn();
    const confirmSpy = vi.spyOn(window, 'confirm').mockReturnValue(true);
    const user = userEvent.setup();
    render(<AccountMenu user={FAKE_USER} loading={false} loginUrl="/auth/google" onLogout={vi.fn()} onDeleteAccount={onDeleteAccount} />);

    await user.click(screen.getByRole('button', { name: 'Conta de Ana Silva' }));
    await user.click(screen.getByRole('button', { name: 'Excluir conta' }));

    expect(onDeleteAccount).toHaveBeenCalled();
    confirmSpy.mockRestore();
  });
});
