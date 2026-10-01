import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ToolLink } from './ToolLink';

describe('ToolLink', () => {
  beforeEach(() => {
    window.history.pushState(null, '', '/');
  });

  it('renders a real href (not a hash) pointing at the tool path', () => {
    render(<ToolLink to="/ferramentas/pdf/comprimir">Comprimir PDF</ToolLink>);
    expect(screen.getByRole('link', { name: 'Comprimir PDF' })).toHaveAttribute('href', '/ferramentas/pdf/comprimir');
  });

  it('navigates via history.pushState on click instead of a full page load', async () => {
    const user = userEvent.setup();
    render(<ToolLink to="/ferramentas/pdf/comprimir">Comprimir PDF</ToolLink>);

    await user.click(screen.getByRole('link', { name: 'Comprimir PDF' }));

    expect(window.location.pathname).toBe('/ferramentas/pdf/comprimir');
  });

  it('calls onNavigate after navigating (used to close menus/dropdowns)', async () => {
    const user = userEvent.setup();
    const onNavigate = vi.fn();
    render(
      <ToolLink to="/ferramentas/pdf/comprimir" onNavigate={onNavigate}>
        Comprimir PDF
      </ToolLink>,
    );

    await user.click(screen.getByRole('link', { name: 'Comprimir PDF' }));

    expect(onNavigate).toHaveBeenCalled();
  });

  it('still runs a given onClick, and skips navigation if it calls preventDefault', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn((event: React.MouseEvent) => event.preventDefault());
    render(
      <ToolLink to="/ferramentas/pdf/comprimir" onClick={onClick}>
        Comprimir PDF
      </ToolLink>,
    );

    await user.click(screen.getByRole('link', { name: 'Comprimir PDF' }));

    expect(onClick).toHaveBeenCalled();
    expect(window.location.pathname).toBe('/');
  });
});
