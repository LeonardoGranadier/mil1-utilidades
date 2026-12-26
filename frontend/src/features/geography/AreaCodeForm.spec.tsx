import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AreaCodeForm } from './AreaCodeForm';

beforeEach(() => localStorage.clear());

const code = () => screen.getByLabelText('DDD ou telefone com DDD');
const city = () => screen.getByLabelText('Ou busque uma cidade');

describe('AreaCodeForm', () => {
  it('tells the state and the cities of a phone number', async () => {
    render(<AreaCodeForm />);
    await userEvent.type(code(), '(19) 98765-4321');
    expect(screen.getByRole('status')).toHaveTextContent('DDD 19');
    expect(screen.getByText('São Paulo')).toBeInTheDocument();
    expect(screen.getByText('Campinas')).toBeInTheDocument();
  });

  it('shows both states when the area crosses the border', async () => {
    render(<AreaCodeForm />);
    await userEvent.type(code(), '61');
    expect(screen.getByText('Goiás, Distrito Federal')).toBeInTheDocument();
    expect(screen.getByText('Brasília (DF)')).toBeInTheDocument();
  });

  it('finds the code of a city, and goes back to the number typed after it', async () => {
    render(<AreaCodeForm />);
    await userEvent.type(city(), 'curitiba{Enter}');
    expect(screen.getByRole('status')).toHaveTextContent('O DDD de Curitiba (PR) é 41');
    await userEvent.type(code(), '71');
    expect(screen.getByRole('status')).toHaveTextContent('DDD 71');
    expect(city()).toHaveValue('');
  });

  it('says when the code does not exist', async () => {
    render(<AreaCodeForm />);
    await userEvent.type(code(), '20');
    expect(screen.getByRole('alert')).toHaveTextContent('O DDD 20 não existe');
  });
});
