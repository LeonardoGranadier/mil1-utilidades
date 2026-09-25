import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ShareButton } from './ShareButton';

describe('ShareButton', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  describe('sem suporte a navigator.share (padrão do jsdom, e da maioria dos navegadores desktop)', () => {
    it('copia o texto pra área de transferência e mostra "Copiado!"', async () => {
      const writeText = vi.fn().mockResolvedValue(undefined);
      // userEvent.setup() sobrescreve qualquer stub de navigator.clipboard
      // definido antes dele — definir depois, mesmo padrão já usado em
      // outras ferramentas do site (ADR-032/037).
      const user = userEvent.setup();
      Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });

      render(<ShareButton text="olá mundo" />);
      expect(screen.getByRole('button', { name: 'Copiar' })).toBeInTheDocument();

      await user.click(screen.getByRole('button', { name: 'Copiar' }));

      expect(writeText).toHaveBeenCalledWith('olá mundo');
      expect(await screen.findByRole('button', { name: 'Copiado!' })).toBeInTheDocument();
    });
  });

  describe('com suporte a navigator.share', () => {
    it('chama a Web Share API em vez de copiar', async () => {
      const share = vi.fn().mockResolvedValue(undefined);
      vi.stubGlobal('navigator', { ...navigator, share });
      const user = userEvent.setup();

      render(<ShareButton text="olá mundo" title="Um título" />);
      expect(screen.getByRole('button', { name: 'Compartilhar' })).toBeInTheDocument();

      await user.click(screen.getByRole('button', { name: 'Compartilhar' }));

      expect(share).toHaveBeenCalledWith({ text: 'olá mundo', title: 'Um título' });
    });

    it('não quebra quando o usuário cancela o share sheet do sistema', async () => {
      const share = vi.fn().mockRejectedValue(new DOMException('cancelado', 'AbortError'));
      vi.stubGlobal('navigator', { ...navigator, share });
      const user = userEvent.setup();

      render(<ShareButton text="olá mundo" />);
      await user.click(screen.getByRole('button', { name: 'Compartilhar' }));

      expect(share).toHaveBeenCalled();
      expect(screen.getByRole('button', { name: 'Compartilhar' })).toBeInTheDocument();
    });
  });
});
