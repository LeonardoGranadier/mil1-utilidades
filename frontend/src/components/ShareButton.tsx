import { useState } from 'react';

interface ShareButtonProps {
  /** Texto a compartilhar/copiar — normalmente o resultado da ferramenta. */
  text: string;
  /** Título opcional passado pra Web Share API (ignorado no fallback de copiar). */
  title?: string;
  disabled?: boolean;
}

/** Botão padronizado de "compartilhar", substituindo o `handleCopy`/`copied`
 * duplicado em ~21 ferramentas de resultado em texto. Usa a Web Share API
 * nativa (`navigator.share`) quando o navegador suporta — abre o share
 * sheet do próprio sistema, melhor experiência em celular — e cai pra
 * copiar pra área de transferência quando não (a maioria dos navegadores
 * desktop hoje, e o ambiente de teste jsdom, que não implementa
 * `navigator.share`). Não é uma ferramenta nova, é a padronização de um
 * padrão que já existia igual em todo lugar (ADR-043). */
export function ShareButton({ text, title, disabled }: ShareButtonProps) {
  const [copied, setCopied] = useState(false);
  const canShare = typeof navigator !== 'undefined' && typeof navigator.share === 'function';

  async function handleClick() {
    if (canShare) {
      try {
        await navigator.share({ text, title });
      } catch {
        // Usuário cancelou o share sheet do sistema, ou a API falhou —
        // comportamento normal, sem erro pro usuário.
      }
      return;
    }
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
    } catch {
      // Clipboard pode ser bloqueado pelo navegador; falha silenciosa é aceitável aqui.
    }
  }

  return (
    <button type="button" onClick={handleClick} disabled={disabled}>
      {canShare ? 'Compartilhar' : copied ? 'Copiado!' : 'Copiar'}
    </button>
  );
}
