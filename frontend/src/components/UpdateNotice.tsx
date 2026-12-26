import { useEffect, useState } from 'react';
import { useLanguage } from '../context/useLanguage';
import { onNewVersion } from '../utils/newVersion';
import './UpdateNotice.css';

const TEXT = {
  pt: { message: 'Nova versão do site disponível.', update: 'Atualizar', later: 'Agora não' },
  en: { message: 'A new version of the site is available.', update: 'Refresh', later: 'Not now' },
};

/** Quem decide quando recarregar é a pessoa: ela pode estar preenchendo algo. */
export function UpdateNotice() {
  const { language } = useLanguage();
  const t = TEXT[language];
  const [visible, setVisible] = useState(false);
  useEffect(() => onNewVersion(() => setVisible(true)), []);

  return (
    <div role="status">
      {visible && (
        <div className="update-notice">
          <span>{t.message}</span>
          <button type="button" className="update-notice-main" onClick={() => window.location.reload()}>
            {t.update}
          </button>
          <button type="button" onClick={() => setVisible(false)}>
            {t.later}
          </button>
        </div>
      )}
    </div>
  );
}
