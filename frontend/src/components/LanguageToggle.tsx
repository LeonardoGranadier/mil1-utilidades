import type { Language } from '../utils/i18n';
import './LanguageToggle.css';

interface LanguageToggleProps {
  language: Language;
  onChange: (language: Language) => void;
}

/** Toggle PT/EN (ADR-064) — só troca o texto fixo do site (cabeçalho,
 * painéis, 404, nomes de categoria); o conteúdo das ~90 ferramentas
 * (labels, subtítulos, formulários) continua só em português por
 * enquanto, decisão explícita do usuário, fica pra uma rodada futura. */
export function LanguageToggle({ language, onChange }: LanguageToggleProps) {
  return (
    <div className="language-toggle" role="group" aria-label="Idioma do site / Site language">
      <button type="button" className={language === 'pt' ? 'active' : undefined} aria-pressed={language === 'pt'} onClick={() => onChange('pt')}>
        PT
      </button>
      <button type="button" className={language === 'en' ? 'active' : undefined} aria-pressed={language === 'en'} onClick={() => onChange('en')}>
        EN
      </button>
    </div>
  );
}
