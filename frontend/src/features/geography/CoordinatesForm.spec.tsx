import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { CoordinatesForm } from './CoordinatesForm';

beforeEach(() => localStorage.clear());

describe('CoordinatesForm', () => {
  it('converts degrees to every format', async () => {
    render(<CoordinatesForm />);
    await userEvent.type(screen.getByLabelText('Coordenada'), '-25,4284; -49,2733');
    expect(screen.getByText('-25.428400, -49.273300')).toBeInTheDocument();
    expect(screen.getByText(`25°25'42.2"S 49°16'23.9"W`)).toBeInTheDocument();
    expect(screen.getByText(/^fuso 22J \(Sul\), E 67\d{4} m, N 71\d{5} m$/)).toBeInTheDocument();
    expect(screen.getByRole('link')).toHaveAttribute('href', expect.stringContaining('mlat=-25.428400&mlon=-49.273300'));
  });

  it('converts from UTM, with thousands separators', async () => {
    render(<CoordinatesForm />);
    await userEvent.selectOptions(screen.getByLabelText('Formato de entrada'), 'UTM');
    await userEvent.type(screen.getByLabelText('Fuso (1 a 60)'), '22');
    await userEvent.type(screen.getByLabelText('Leste, E (metros)'), '673.000');
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    await userEvent.type(screen.getByLabelText('Norte, N (metros)'), '7.185.000');
    expect(screen.getByText(/^-25\.4\d+, -49\.2\d+$/)).toBeInTheDocument();
    await userEvent.type(screen.getByLabelText('Fuso (1 a 60)'), '9');
    expect(screen.getByRole('alert')).toBeInTheDocument();
  });

  it('explains what it could not read', async () => {
    render(<CoordinatesForm />);
    await userEvent.type(screen.getByLabelText('Coordenada'), 'curitiba');
    expect(screen.getByRole('alert')).toHaveTextContent('Não entendi');
  });
});
