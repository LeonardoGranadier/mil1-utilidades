import type { AnchorHTMLAttributes } from 'react';
import { navigate } from '../utils/routes';

interface ToolLinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  to: string;
  onNavigate?: () => void;
}

/** `<a>` de navegação interna (ADR-065) — `href` é sempre o caminho real
 * (bom pra SEO, abrir em nova aba, Ctrl+clique), mas o clique normal nunca
 * deixa o navegador seguir esse `href` de verdade: intercepta e troca de
 * tela via `navigate()` (`history.pushState`), sem recarregar a página.
 * `onNavigate` é só pra efeito colateral de UI (fechar menu/dropdown), não
 * pra navegação em si — isso já é feito aqui, não precisa repetir em cada
 * lugar que usa este componente. */
export function ToolLink({ to, onNavigate, onClick, children, ...rest }: ToolLinkProps) {
  return (
    <a
      href={to}
      onClick={(event) => {
        onClick?.(event);
        if (event.defaultPrevented) return;
        event.preventDefault();
        navigate(to);
        onNavigate?.();
      }}
      {...rest}
    >
      {children}
    </a>
  );
}
