import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { getSunlight } from '../../services/publicData';
import { SolarEnergyForm } from './SolarEnergyForm';

vi.mock('../../services/publicData', () => ({ getSunlight: vi.fn() }));
const sunMock = vi.mocked(getSunlight);

beforeEach(() => {
  localStorage.clear();
  sunMock.mockReset().mockResolvedValue([5, 5, 5, 5, 5, 3, 5, 5, 5, 5, 5, 5]);
});

it('sizes the system for a city, retrying after a failure', async () => {
  sunMock.mockRejectedValueOnce(new Error('x'));
  render(<SolarEnergyForm />);
  await userEvent.type(screen.getByLabelText(/^Consumo/), '300');
  expect(screen.getByText('Escolha uma cidade para ver a estimativa.')).toBeInTheDocument();
  await userEvent.type(screen.getByLabelText('Cidade'), 'curitiba{Enter}');
  await userEvent.click(await screen.findByRole('button', { name: 'Tentar de novo' }));

  expect((await screen.findByText('Placas')).nextSibling).toHaveTextContent('5');
  expect(screen.getByText('jun').nextSibling).toHaveTextContent('186');
  expect(screen.queryByText('Valor dessa energia por mês')).not.toBeInTheDocument();
  await userEvent.type(screen.getByLabelText(/^Preço/), '0,95');
  expect(screen.getByText('Valor dessa energia por mês').nextSibling).toHaveTextContent('R$ 288');
});

it('refuses values that make no sense', async () => {
  render(<SolarEnergyForm />);
  await userEvent.type(screen.getByLabelText(/^Consumo/), '-3');
  await userEvent.type(screen.getByLabelText(/^Preço/), '95');
  expect(screen.getAllByRole('alert')).toHaveLength(2);
});
