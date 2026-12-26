import { render, screen } from '@testing-library/react';
import { LanguageProvider } from '../../context/LanguageProvider';
import userEvent from '@testing-library/user-event';
import { getFeriados } from '../../services/utilities';
import { FeriadosForm } from './FeriadosForm';

vi.mock('../../services/utilities', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../services/utilities')>();
  return { ...actual, getFeriados: vi.fn() };
});

const getFeriadosMock = vi.mocked(getFeriados);

describe('FeriadosForm', () => {
  afterEach(() => {
    getFeriadosMock.mockReset();
  });

  it('defaults to the current year and lists the holidays returned', async () => {
    getFeriadosMock.mockResolvedValue([
      { date: '2026-01-01', name: 'Confraternização mundial', type: 'national', weekday: 'quinta-feira' },
      { date: '2026-12-25', name: 'Natal', type: 'national', weekday: 'sexta-feira' },
    ]);
    const user = userEvent.setup();
    render(<FeriadosForm />);

    expect(screen.getByLabelText('Ano')).toHaveValue(String(new Date().getFullYear()));

    await user.click(screen.getByRole('button', { name: 'Consultar' }));

    expect(await screen.findByText('Confraternização mundial')).toBeInTheDocument();
    expect(screen.getByText('Natal')).toBeInTheDocument();
  });

  it('shows the backend error message on failure', async () => {
    getFeriadosMock.mockRejectedValue(new Error('Ano deve ter 4 dígitos (ex.: 2026).'));
    const user = userEvent.setup();
    render(<FeriadosForm />);

    await user.clear(screen.getByLabelText('Ano'));
    await user.type(screen.getByLabelText('Ano'), '26');
    await user.click(screen.getByRole('button', { name: 'Consultar' }));

    expect(await screen.findByText('Ano deve ter 4 dígitos (ex.: 2026).')).toBeInTheDocument();
  });

  it('works in English', async () => {
    localStorage.setItem('mil1:language', 'en');
    getFeriadosMock.mockResolvedValue([{ date: '2026-12-25', name: 'Natal', type: 'national', weekday: 'sexta-feira' }]);
    render(
      <LanguageProvider>
        <FeriadosForm />
      </LanguageProvider>,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Look up' }));
    expect(await screen.findByText('Christmas Day')).toBeInTheDocument();
    expect(screen.getByText('12/25/2026')).toBeInTheDocument();
    expect(screen.getByText('Friday')).toBeInTheDocument();
    localStorage.clear();
  });
});
