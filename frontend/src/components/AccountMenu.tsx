import { useEffect, useRef, useState } from 'react';
import type { AuthUser } from '../services/auth';
import { TRANSLATIONS, type Language } from '../utils/i18n';
import './AccountMenu.css';

interface AccountMenuProps {
  user: AuthUser | null;
  loading: boolean;
  loginUrl: string;
  onLogout: () => void;
  onDeleteAccount: () => void;
  language?: Language;
}

/** Login opcional (ADR-040) — só pra sincronizar favoritos/histórico entre
 * aparelhos; deslogado, o site funciona exatamente como sempre funcionou
 * (localStorage, ADR-039). Sem usuário: botão de login (navegação de
 * página inteira pro Google, não um clique que abre modal). Com usuário:
 * avatar + menu (Sair / Excluir conta). */
export function AccountMenu({ user, loading, loginUrl, onLogout, onDeleteAccount, language = 'pt' }: AccountMenuProps) {
  const t = TRANSLATIONS[language].account;
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    function onClickOutside(event: MouseEvent) {
      if (!containerRef.current?.contains(event.target as Node)) setOpen(false);
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') setOpen(false);
    }
    document.addEventListener('mousedown', onClickOutside);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onClickOutside);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  function handleDeleteClick() {
    const confirmed = window.confirm(t.deleteConfirm);
    if (confirmed) {
      setOpen(false);
      onDeleteAccount();
    }
  }

  if (loading) {
    return <span className="account-menu-loading" aria-hidden="true" />;
  }

  if (!user) {
    return (
      <a className="account-login-button" href={loginUrl}>
        {t.loginWithGoogle}
      </a>
    );
  }

  return (
    <div className="account-menu" ref={containerRef}>
      <button
        type="button"
        className="account-avatar-button"
        aria-haspopup="true"
        aria-expanded={open}
        aria-label={t.accountOfAria(user.name)}
        onClick={() => setOpen((value) => !value)}
      >
        {user.avatarUrl ? (
          <img src={user.avatarUrl} alt="" className="account-avatar" />
        ) : (
          <span className="account-avatar-fallback" aria-hidden="true">
            {user.name.charAt(0).toUpperCase()}
          </span>
        )}
      </button>

      {open && (
        <div className="header-panel-dropdown account-dropdown">
          <p className="account-name">{user.name}</p>
          <p className="account-email">{user.email}</p>
          <button
            type="button"
            onClick={() => {
              setOpen(false);
              onLogout();
            }}
          >
            {t.signOut}
          </button>
          <button type="button" className="account-delete" onClick={handleDeleteClick}>
            {t.deleteAccount}
          </button>
        </div>
      )}
    </div>
  );
}
