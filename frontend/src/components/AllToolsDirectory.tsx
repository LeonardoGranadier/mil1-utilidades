import { useLanguage } from '../context/languageContextCore';
import { CATEGORIES } from '../tools';
import { getCategoryAccent, hexToRgba } from '../utils/categoryAccents';
import { translateCategoryLabel } from '../utils/i18n';
import { toolPath } from '../utils/routes';
import { translateToolLabel, translateToolSubtitle } from '../utils/toolTranslations';
import { ToolLink } from './ToolLink';
import './AllToolsDirectory.css';

interface AllToolsDirectoryProps {
  onNavigate?: () => void;
}

/** Página inicial (hash vazio, ver App.tsx `isHomeView`) — substitui a
 * antiga dupla "Ferramentas populares" (curadoria de 9) + ferramenta
 * padrão aberta (ADR-063): agora lista o catálogo inteiro, agrupado por
 * categoria, como um diretório — pedido do usuário com uma referência
 * visual (123apps) de um site de ferramentas que mostra tudo de cara em
 * vez de abrir direto numa ferramenta específica. Mantém o visual "vidro
 * escuro com brilho neon" (ADR-053/055), só reaproveitado pro catálogo
 * inteiro em vez de uma curadoria pequena — cada categoria já tem sua cor
 * em `utils/categoryAccents.ts`, nenhuma decisão de cor nova aqui. */
export function AllToolsDirectory({ onNavigate }: AllToolsDirectoryProps) {
  const { language, t: translations } = useLanguage();
  const t = translations.home;
  return (
    <div className="all-tools-directory">
      <header className="all-tools-hero">
        <img className="all-tools-hero-logo" src="/logo-mark.png" alt="" width={48} height={48} aria-hidden="true" />
        <h1>Mil1 Utilidades</h1>
        <p>{t.subtitle}</p>
      </header>

      {CATEGORIES.map((category) => {
        const accent = getCategoryAccent(category.id);
        const categoryLabel = translateCategoryLabel(language, category.id, category.label);
        return (
          <section key={category.id} className="all-tools-category">
            <h2 className="all-tools-category-title" style={{ color: accent, borderColor: hexToRgba(accent, 0.4) }}>
              <span aria-hidden="true">{category.icon}</span> {categoryLabel}
            </h2>
            <div className="all-tools-grid">
              {category.tools.map((tool) => (
                <ToolLink
                  key={tool.id}
                  className="all-tools-card"
                  to={toolPath(category.id, tool.id)}
                  onNavigate={onNavigate}
                  style={{
                    borderColor: hexToRgba(accent, 0.45),
                    boxShadow: `0 0 0 1px ${hexToRgba(accent, 0.08)} inset, 0 4px 18px ${hexToRgba(accent, 0.18)}`,
                  }}
                >
                  <span
                    className="all-tools-icon"
                    aria-hidden="true"
                    style={{ background: hexToRgba(accent, 0.16), borderColor: hexToRgba(accent, 0.5) }}
                  >
                    {tool.icon}
                  </span>
                  <span className="all-tools-text">
                    <span className="all-tools-label">{translateToolLabel(language, category.id, tool.id, tool.label)}</span>
                    <span className="all-tools-subtitle">{translateToolSubtitle(language, category.id, tool.id, tool.subtitle)}</span>
                  </span>
                </ToolLink>
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
