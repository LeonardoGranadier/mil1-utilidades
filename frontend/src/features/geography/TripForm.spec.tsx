import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { TripForm } from './TripForm';

beforeEach(() => localStorage.clear());

const km = () => screen.getByLabelText('Km de estrada (só a ida)');

async function type(label: string, value: string) {
  const field = screen.getByLabelText(label);
  await userEvent.clear(field);
  if (value) await userEvent.type(field, value);
}

describe('TripForm', () => {
  it('estimates the road between two cities and splits the cost', async () => {
    render(<TripForm />);
    await type('Cidade de partida', 'sao paulo sp{Enter}');
    await type('Cidade de chegada', 'rio de janeiro rj{Enter}');

    expect(screen.getByRole('status')).toHaveTextContent('São Paulo → Rio de Janeiro: 358 km em linha reta');
    expect(km()).toHaveValue('430');
    expect(screen.getByText(/^Estimativa/)).toBeInTheDocument();

    await type('Km de estrada (só a ida)', '400');
    expect(screen.queryByText(/^Estimativa/)).not.toBeInTheDocument();
    await type('Consumo do carro (km/l)', '10');
    await type('Preço do combustível (R$/litro)', '6,00');
    await type('Pedágios na ida (R$, opcional)', '50');
    await type('Pessoas para dividir', '4');
    await userEvent.click(screen.getByLabelText('Ida e volta'));

    expect(screen.getByText('Custo total').nextSibling).toHaveTextContent('R$ 580,00');
    expect(screen.getByText('Por pessoa').nextSibling).toHaveTextContent('R$ 145,00');
    expect(screen.getByText('800 km')).toBeInTheDocument();
  });

  it('works without cities, reading "1.200" as one thousand two hundred', async () => {
    render(<TripForm />);
    await type('Km de estrada (só a ida)', '1.200');
    expect(screen.getByText('1.200 km')).toBeInTheDocument();
    expect(screen.getByText('17 h 9 min')).toBeInTheDocument();
    expect(screen.getByText(/Preencha o consumo/)).toBeInTheDocument();
  });

  it('drops the typed km when a city changes', async () => {
    render(<TripForm />);
    await type('Km de estrada (só a ida)', '999');
    await type('Cidade de partida', 'curitiba{Enter}');
    expect(km()).toHaveValue('');
  });

  it.each([
    ['Km de estrada (só a ida)', '0'],
    ['Consumo do carro (km/l)', '0'],
    ['Pessoas para dividir', '1,5'],
    ['Velocidade média (km/h)', ''],
    ['Pedágios na ida (R$, opcional)', '-5'],
  ])('points at an invalid field: %s', async (label, value) => {
    render(<TripForm />);
    await type('Km de estrada (só a ida)', '100');
    await type(label, value);
    expect(screen.getByRole('alert')).toHaveTextContent(label);
    expect(screen.queryByText('Tempo dirigindo')).not.toBeInTheDocument();
  });
});
