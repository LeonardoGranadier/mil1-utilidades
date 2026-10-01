import { useLanguage } from '../context/languageContextCore';
import './FavoriteToggleButton.css';

interface FavoriteToggleButtonProps {
  isFavorite: boolean;
  onToggle: () => void;
}

/** Estrela ao lado do título da ferramenta ativa (ver `App.tsx`) — marca/
 * desmarca a ferramenta atual como favorita. Estado em si vive no
 * `App.tsx` (`useFavorites`), mesmo padrão dos painéis do cabeçalho. */
export function FavoriteToggleButton({ isFavorite, onToggle }: FavoriteToggleButtonProps) {
  const { t: translations } = useLanguage();
  const t = translations.favoriteToggle;
  return (
    <button
      type="button"
      className={`favorite-toggle-button${isFavorite ? ' active' : ''}`}
      aria-pressed={isFavorite}
      aria-label={isFavorite ? t.remove : t.add}
      onClick={onToggle}
    >
      {isFavorite ? '★' : '☆'}
    </button>
  );
}
