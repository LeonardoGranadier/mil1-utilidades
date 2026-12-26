import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { getNameFigures } from '../../services/publicData';
import { NamePopularityForm } from './NamePopularityForm';

vi.mock('../../services/publicData', () => ({ getNameFigures: vi.fn() }));
const namesMock = vi.mocked(getNameFigures);

beforeEach(() => {
  localStorage.clear();
  namesMock.mockReset().mockResolvedValue({
    total: 3_430_608, percent: 1.6893, rank: 4, women: 10, men: 990, medianAge: 23,
    decades: [{ decade: 1930, people: 50 }, { decade: 2000, people: 100 }],
  });
});

async function search(name: string) {
  await userEvent.type(screen.getByLabelText('Primeiro nome'), `${name}{Enter}`);
}

describe('NamePopularityForm', () => {
  it('shows how common a name is, and by state', async () => {
    render(<NamePopularityForm />);
    await search('João');
    expect(await screen.findByText('João: 3.430.608 pessoas')).toBeInTheDocument();
    expect(namesMock).toHaveBeenCalledWith('joao', 0);
    expect(screen.getByText('4º')).toBeInTheDocument();
    expect(screen.getByText('1 em cada 59')).toBeInTheDocument();
    expect(screen.getByText('99%')).toBeInTheDocument();
    expect(screen.getByText('até 1939')).toBeInTheDocument();

    await userEvent.selectOptions(screen.getByLabelText('Onde'), 'Paraná');
    expect(namesMock).toHaveBeenLastCalledWith('joao', 41);
  });

  it('refuses a full name without asking IBGE', async () => {
    render(<NamePopularityForm />);
    await search('Ana Clara');
    expect(screen.getByRole('alert')).toHaveTextContent('só o primeiro nome');
    expect(namesMock).not.toHaveBeenCalled();
  });

  it('tells a rare name from a failure', async () => {
    namesMock.mockResolvedValueOnce('unknown').mockRejectedValueOnce(new Error('HTTP 503'));
    render(<NamePopularityForm />);
    await search('Xyzwq');
    expect(await screen.findByText(/não divulga dados de "Xyzwq"/)).toBeInTheDocument();
    await userEvent.clear(screen.getByLabelText('Primeiro nome'));
    await search('Leo');
    await userEvent.click(await screen.findByRole('button', { name: 'Tentar de novo' }));
    expect(await screen.findByText(/^Leo:/)).toBeInTheDocument();
  });
});
