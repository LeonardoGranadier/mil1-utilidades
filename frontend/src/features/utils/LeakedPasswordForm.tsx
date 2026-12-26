import { useRef, useState } from 'react';
import { useLanguage } from '../../context/useLanguage';
import { getPasswordLeakCount } from '../../services/publicData';
import './LeakedPasswordForm.css';

type FormState = { phase: 'idle' } | { phase: 'loading' } | { phase: 'result'; count: number } | { phase: 'error' };

const TEXT = {
  pt: {
    locale: 'pt-BR',
    heading: 'Minha senha já vazou?',
    label: 'Senha',
    show: 'Mostrar senha',
    submit: 'Verificar',
    submitting: 'Verificando…',
    leaked: (count: string, once: boolean) => `Essa senha já vazou: aparece ${count} ${once ? 'vez' : 'vezes'} em vazamentos conhecidos.`,
    leakedAdvice: 'Troque-a em todos os lugares onde você a usa, por uma senha diferente em cada site.',
    safe: 'Essa senha não aparece nos vazamentos conhecidos.',
    safeAdvice: 'Isso não quer dizer que ela seja forte. Prefira senhas longas e diferentes em cada site.',
    unavailable: 'Não foi possível verificar agora. Verifique sua internet e tente de novo.',
    hint: 'Sua senha não sai do seu aparelho. O navegador calcula um código dela (SHA-1) e envia só os 5 primeiros dos 40 caracteres ao Pwned Passwords, do Have I Been Pwned. A comparação final é feita aqui.',
  },
  en: {
    locale: 'en-US',
    heading: 'Has my password leaked?',
    label: 'Password',
    show: 'Show password',
    submit: 'Check',
    submitting: 'Checking…',
    leaked: (count: string, once: boolean) => `This password has leaked: it appears ${count} ${once ? 'time' : 'times'} in known breaches.`,
    leakedAdvice: 'Change it everywhere you use it, with a different password on each site.',
    safe: 'This password does not appear in known breaches.',
    safeAdvice: "That doesn't mean it is strong. Prefer long passwords, different on each site.",
    unavailable: 'Could not check right now. Check your connection and try again.',
    hint: 'Your password never leaves your device. The browser computes a code from it (SHA-1) and sends only the first 5 of its 40 characters to Pwned Passwords, by Have I Been Pwned. The final comparison happens here.',
  },
};

export function LeakedPasswordForm() {
  const { language } = useLanguage();
  const t = TEXT[language];
  const [password, setPassword] = useState('');
  const [visible, setVisible] = useState(false);
  const [state, setState] = useState<FormState>({ phase: 'idle' });
  // Descarta a resposta de uma senha que já foi editada: senão o aviso
  // "não vazou" poderia aparecer para outra senha.
  const requestId = useRef(0);

  function handleChange(value: string) {
    requestId.current += 1;
    setPassword(value);
    setState({ phase: 'idle' });
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    const id = ++requestId.current;
    setState({ phase: 'loading' });
    try {
      const count = await getPasswordLeakCount(password);
      if (id === requestId.current) setState({ phase: 'result', count });
    } catch {
      if (id === requestId.current) setState({ phase: 'error' });
    }
  }

  const isBusy = state.phase === 'loading';

  return (
    <section className="leaked-password-form">
      <h3>{t.heading}</h3>

      <form onSubmit={handleSubmit}>
        <label htmlFor="leaked-password">{t.label}</label>
        <div className="leaked-password-row">
          <input
            id="leaked-password"
            type={visible ? 'text' : 'password'}
            required
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            value={password}
            onChange={(event) => handleChange(event.target.value)}
          />
          <button type="submit" disabled={isBusy}>
            {isBusy ? t.submitting : t.submit}
          </button>
        </div>
        <label className="leaked-password-show">
          <input type="checkbox" checked={visible} onChange={(event) => setVisible(event.target.checked)} />
          {t.show}
        </label>
      </form>

      {state.phase === 'error' && (
        <p className="error" role="alert">
          {t.unavailable}
        </p>
      )}

      {state.phase === 'result' && (
        <div className={state.count > 0 ? 'result leaked' : 'result'} role="status">
          <p>
            <strong>{state.count > 0 ? t.leaked(state.count.toLocaleString(t.locale), state.count === 1) : t.safe}</strong>
          </p>
          <p>{state.count > 0 ? t.leakedAdvice : t.safeAdvice}</p>
        </div>
      )}

      <p className="hint">{t.hint}</p>
    </section>
  );
}
