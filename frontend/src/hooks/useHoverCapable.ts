import { useEffect, useState } from 'react';

const QUERY = '(hover: hover) and (pointer: fine)';

/**
 * Dispositivo tem mouse de verdade (hover funciona)? Usado pra só mostrar o
 * menu suspenso ao passar o mouse em telas que suportam isso — em toque,
 * cai de volta pro comportamento antigo (tocar já navega, sub-abas sempre
 * visíveis), já que não existe "passar o mouse" real numa tela de toque.
 */
export function useHoverCapable(): boolean {
  const [supportsHover, setSupportsHover] = useState(
    () => typeof window !== 'undefined' && window.matchMedia(QUERY).matches,
  );

  useEffect(() => {
    const mql = window.matchMedia(QUERY);
    function handleChange(event: MediaQueryListEvent) {
      setSupportsHover(event.matches);
    }
    mql.addEventListener('change', handleChange);
    return () => mql.removeEventListener('change', handleChange);
  }, []);

  return supportsHover;
}
