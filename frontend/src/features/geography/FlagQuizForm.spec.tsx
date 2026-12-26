import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { COUNTRIES } from './countries';
import { FlagQuizForm } from './FlagQuizForm';

const optionNames = () =>
  within(screen.getByRole('group', { name: 'Opções' }))
    .getAllByRole('button')
    .map((button) => button.textContent);

describe('FlagQuizForm', () => {
  it('shows the flag without naming the country, then reveals the answer', async () => {
    const user = userEvent.setup();
    render(<FlagQuizForm />);
    const code = /flags\/(\w\w)\.webp/.exec(screen.getByAltText('Bandeira de um país').getAttribute('src')!)![1].toUpperCase();
    const country = COUNTRIES.find((item) => item.code === code)!;

    await user.click(screen.getByRole('button', { name: country.name.pt }));

    expect(screen.getByRole('status')).toHaveTextContent(`Acertou!É ${country.name.pt}. Capital: ${country.capital.pt}.`);
    expect(screen.getByText('1 acerto')).toBeInTheDocument();
  });

  it('starts a new game with only that continent when it changes', async () => {
    const user = userEvent.setup();
    render(<FlagQuizForm />);
    await user.click(screen.getByRole('button', { name: optionNames()[0]! }));

    await user.selectOptions(screen.getByLabelText('Continente'), 'Oceania');

    expect(screen.getByText('Rodada 1 de 10')).toBeInTheDocument();
    expect(screen.getByText('0 acertos')).toBeInTheDocument();
    const oceania = COUNTRIES.filter(({ continent }) => continent === 'oceania').map(({ name }) => name.pt);
    optionNames().forEach((name) => expect(oceania).toContain(name));
  });
});
