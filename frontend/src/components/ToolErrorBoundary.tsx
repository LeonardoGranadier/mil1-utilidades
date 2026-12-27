import { Component, type ReactNode } from 'react';
import type { Language } from '../utils/i18n';

const TEXT = {
  pt: { message: 'Não foi possível abrir esta ferramenta. Verifique sua internet e tente de novo.', retry: 'Recarregar' },
  en: { message: 'Could not open this tool. Check your connection and try again.', retry: 'Reload' },
};

interface Props {
  language: Language;
  children: ReactNode;
}

/** Sem isto, uma ferramenta que não baixou deixaria o site inteiro vazio. */
export class ToolErrorBoundary extends Component<Props, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) return this.props.children;
    const t = TEXT[this.props.language];
    return (
      <section>
        <p className="error" role="alert">
          {t.message}
        </p>
        <button type="button" onClick={() => window.location.reload()}>
          {t.retry}
        </button>
      </section>
    );
  }
}
