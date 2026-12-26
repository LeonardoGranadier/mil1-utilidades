import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { onNewVersion } from '../utils/newVersion';
import { UpdateNotice } from './UpdateNotice';

vi.mock('../utils/newVersion', () => ({ onNewVersion: vi.fn(() => () => {}) }));

it('shows up with a new version and can be dismissed', async () => {
  render(<UpdateNotice />);
  expect(screen.queryByRole('button')).not.toBeInTheDocument();
  act(() => vi.mocked(onNewVersion).mock.calls[0][0]());
  expect(screen.getByRole('button', { name: 'Atualizar' })).toBeInTheDocument();
  await userEvent.click(screen.getByRole('button', { name: 'Agora não' }));
  expect(screen.queryByText(/Nova versão/)).not.toBeInTheDocument();
});
