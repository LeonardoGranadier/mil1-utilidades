import { useEffect, useState } from 'react';
import { loadedSeoContent, loadSeoContent } from '../seo/load';
import type { Tool } from '../tools';
import { ToolAbout } from './ToolAbout';

/** Texto de ajuda da ferramenta. Espera a ferramenta carregar: aparecendo
 * antes, seria empurrado para baixo quando ela chegasse (ADR-135). Usar com
 * `key` por ferramenta. */
export function ToolHelp({ categoryId, tool }: { categoryId: string; tool: Tool }) {
  const [content, setContent] = useState(() =>
    tool.Component.isLoaded() ? loadedSeoContent(categoryId, tool.id) : undefined,
  );

  useEffect(() => {
    let active = true;
    // Sem o texto a ferramenta funciona igual; sem a ferramenta, ainda ajuda.
    void Promise.allSettled([loadSeoContent(categoryId, tool.id), tool.Component.preload()]).then(([text]) => {
      if (active && text.status === 'fulfilled') setContent(text.value);
    });
    return () => {
      active = false;
    };
  }, [categoryId, tool]);

  return content ? <ToolAbout content={content} label={tool.label} /> : null;
}
