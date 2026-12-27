import { type ComponentType, createElement, lazy, type ReactElement, useState } from 'react';

export interface ToolComponent {
  (): ReactElement;
  preload: () => Promise<unknown>;
  isLoaded: () => boolean;
}

/** Como o `lazy` do React, mas mostra na hora, sem passar pelo aviso de
 * "carregando", o que já foi baixado com `preload` (ADR-135). */
export function lazyTool(load: () => Promise<ComponentType>): ToolComponent {
  let loaded: ComponentType | undefined;
  const preload = async () => {
    loaded ??= await load();
    return { default: loaded };
  };
  const Lazy = lazy(preload);

  function LazyTool() {
    // Escolhido uma vez: trocar no meio apagaria o que a pessoa digitou.
    const [Current] = useState<ComponentType>(() => loaded ?? Lazy);
    return createElement(Current);
  }
  return Object.assign(LazyTool, { preload, isLoaded: () => loaded !== undefined });
}
