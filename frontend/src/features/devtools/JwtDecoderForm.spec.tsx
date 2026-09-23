import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { JwtDecoderForm } from './JwtDecoderForm';

const SAMPLE_JWT =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c';

describe('JwtDecoderForm', () => {
  it('decodes a valid JWT into header and payload', async () => {
    const user = userEvent.setup();
    render(<JwtDecoderForm />);

    await user.type(screen.getByLabelText('Token JWT'), SAMPLE_JWT);
    await user.click(screen.getByRole('button', { name: 'Decodificar' }));

    expect(screen.getByLabelText('Header')).toHaveValue(JSON.stringify({ alg: 'HS256', typ: 'JWT' }, null, 2));
    expect(screen.getByLabelText('Payload')).toHaveValue(
      JSON.stringify({ sub: '1234567890', name: 'John Doe', iat: 1516239022 }, null, 2),
    );
  });

  it('shows an error for an invalid token', async () => {
    const user = userEvent.setup();
    render(<JwtDecoderForm />);

    await user.type(screen.getByLabelText('Token JWT'), 'not-a-jwt');
    await user.click(screen.getByRole('button', { name: 'Decodificar' }));

    expect(await screen.findByText(/./, { selector: '.error' })).toBeInTheDocument();
  });
});
