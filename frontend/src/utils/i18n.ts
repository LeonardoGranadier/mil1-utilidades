const STORAGE_KEY = 'mil1:language';
const DEFAULT_LANGUAGE: Language = 'pt';

export type Language = 'pt' | 'en';

export interface Translations {
  categories: Record<string, string>;
  search: {
    label: string;
    placeholder: string;
    noResults: string;
    /** Busca grande da home (ADR-082) — rótulo visível e placeholder com exemplos. */
    heroLabel: string;
    heroPlaceholder: string;
  };
  header: {
    favorites: string;
    history: string;
    apiLoading: string;
    apiOk: string;
    apiError: string;
    openMenu: string;
    closeMenu: string;
    categoriesNav: string;
    mobileCategoriesNav: string;
    homeLink: string;
  };
  favoritesPanel: {
    title: string;
    empty: string;
    removeAria: (label: string) => string;
  };
  historyPanel: {
    title: string;
    empty: string;
    clear: string;
  };
  /** Atalhos pessoais no alto da home (ADR-083). */
  homeShortcuts: {
    sectionLabel: string;
    favorites: string;
    recent: string;
  };
  favoriteToggle: {
    add: string;
    remove: string;
  };
  account: {
    loginWithGoogle: string;
    signOut: string;
    deleteAccount: string;
    deleteConfirm: string;
    accountOfAria: (name: string) => string;
  };
  notFound: {
    title: string;
    message: string;
  };
  home: {
    subtitle: string;
    featuredTitle: string;
    featuredSubtitle: string;
    highlightsTitle: string;
    /** Nome completo da contagem, para leitor de tela. */
    toolCount: (count: number) => string;
  };
  popularTools: {
    title: string;
  };
  footer: {
    license: string;
    privacy: string;
    terms: string;
  };
  donate: {
    trigger: string;
    message: string;
    copy: string;
    copied: string;
  };
  loading: string;
  /** Saudações de fim de ano (ADR-100). */
  season: {
    christmas: string;
    newYear: (year: number) => string;
  };
}

/** Preparação de infraestrutura de i18n (ADR-064) — traduz só o "chrome"
 * fixo do site (cabeçalho, painéis, 404, nomes das 9 categorias). O
 * conteúdo das ~90 ferramentas (labels, subtítulos, textos de formulário)
 * continua só em português por decisão explícita do usuário, fica pra uma
 * rodada futura separada. Nomes de categoria duplicam a string já usada em
 * `tools.ts` (campo `label`, só em PT) — pequena duplicação deliberada
 * (9 strings) pra manter esse dicionário autocontido e com os dois
 * idiomas sempre explícitos lado a lado. */
export const TRANSLATIONS: Record<Language, Translations> = {
  pt: {
    categories: {
      links: 'Links',
      imagens: 'Imagens',
      pdf: 'PDF',
      'audio-video': 'Áudio e vídeo',
      'dev-tools': 'Dev Tools',
      'matematica-financas': 'Matemática e Finanças',
      produtividade: 'Produtividade',
      utilitarios: 'Utilitários',
      geografia: 'Geografia',
      investidor: 'Investidor',
    },
    search: {
      label: 'Buscar ferramenta',
      placeholder: 'Buscar ferramenta…',
      noResults: 'Nenhuma ferramenta encontrada.',
      heroLabel: 'O que você quer fazer hoje?',
      heroPlaceholder: 'Ex.: juntar PDF, tirar fundo de foto…',
    },
    header: {
      favorites: 'Favoritos',
      history: 'Histórico',
      apiLoading: 'Conectando…',
      apiOk: 'API online',
      apiError: 'API indisponível',
      openMenu: 'Abrir menu de categorias',
      closeMenu: 'Fechar menu',
      categoriesNav: 'Categorias de ferramentas',
      mobileCategoriesNav: 'Categorias de ferramentas (menu lateral)',
      homeLink: 'Ir para a página inicial',
    },
    favoritesPanel: {
      title: 'Favoritos',
      empty: 'Nenhum favorito ainda. Clique na estrela ao lado do título de uma ferramenta pra adicionar.',
      removeAria: (label) => `Remover ${label} dos favoritos`,
    },
    historyPanel: {
      title: 'Histórico',
      empty: 'Nenhuma ferramenta visitada ainda nesta sessão.',
      clear: 'Limpar',
    },
    homeShortcuts: {
      sectionLabel: 'Seus atalhos',
      favorites: '⭐ Suas favoritas',
      recent: '🕒 Usadas recentemente',
    },
    favoriteToggle: {
      add: 'Adicionar aos favoritos',
      remove: 'Remover dos favoritos',
    },
    account: {
      loginWithGoogle: 'Entrar com Google',
      signOut: 'Sair',
      deleteAccount: 'Excluir conta',
      deleteConfirm:
        'Tem certeza que deseja excluir sua conta? Isso apaga também seus favoritos e histórico salvos — não dá pra desfazer.',
      accountOfAria: (name) => `Conta de ${name}`,
    },
    notFound: {
      title: 'Não encontramos essa ferramenta.',
      message: 'O link pode estar quebrado, digitado errado, ou a ferramenta pode não existir mais.',
    },
    home: {
      subtitle: 'Ferramentas rápidas de arquivo — encurtar links, PDF, imagens, áudio e vídeo — sem cadastro.',
      featuredTitle: 'Baixe vídeos por link',
      featuredSubtitle: 'Cole o link, escolha a resolução e baixe — com som, sem cadastro.',
      highlightsTitle: 'Destaques',
      toolCount: (count) => `${count} ferramentas`,
    },
    popularTools: {
      title: '⭐ Ferramentas populares',
    },
    footer: {
      license: 'Licença',
      privacy: 'Privacidade',
      terms: 'Termos de uso',
    },
    donate: {
      trigger: '☕ Apoie o projeto',
      message: 'Gostou do site? Um PIX de qualquer valor ajuda a manter no ar.',
      copy: 'Copiar chave',
      copied: 'Copiado!',
    },
    loading: 'Carregando…',
    season: {
      christmas: 'Feliz Natal!',
      newYear: (year) => `Feliz ${year}!`,
    },
  },
  en: {
    categories: {
      links: 'Links',
      imagens: 'Images',
      pdf: 'PDF',
      'audio-video': 'Audio & Video',
      'dev-tools': 'Dev Tools',
      'matematica-financas': 'Math & Finance',
      produtividade: 'Productivity',
      utilitarios: 'Utilities',
      geografia: 'Geography',
      investidor: 'Investor',
    },
    search: {
      label: 'Search tools',
      placeholder: 'Search tools…',
      noResults: 'No tools found.',
      heroLabel: 'What do you want to do today?',
      heroPlaceholder: 'E.g. merge PDF, remove background…',
    },
    header: {
      favorites: 'Favorites',
      history: 'History',
      apiLoading: 'Connecting…',
      apiOk: 'API online',
      apiError: 'API unavailable',
      openMenu: 'Open category menu',
      closeMenu: 'Close menu',
      categoriesNav: 'Tool categories',
      mobileCategoriesNav: 'Tool categories (side menu)',
      homeLink: 'Go to homepage',
    },
    favoritesPanel: {
      title: 'Favorites',
      empty: "No favorites yet. Click the star next to a tool's title to add one.",
      removeAria: (label) => `Remove ${label} from favorites`,
    },
    historyPanel: {
      title: 'History',
      empty: 'No tools visited yet this session.',
      clear: 'Clear',
    },
    homeShortcuts: {
      sectionLabel: 'Your shortcuts',
      favorites: '⭐ Your favorites',
      recent: '🕒 Recently used',
    },
    favoriteToggle: {
      add: 'Add to favorites',
      remove: 'Remove from favorites',
    },
    account: {
      loginWithGoogle: 'Sign in with Google',
      signOut: 'Sign out',
      deleteAccount: 'Delete account',
      deleteConfirm:
        "Are you sure you want to delete your account? This also erases your saved favorites and history — this can't be undone.",
      accountOfAria: (name) => `Account for ${name}`,
    },
    notFound: {
      title: "We couldn't find that tool.",
      message: 'The link might be broken, mistyped, or the tool may no longer exist.',
    },
    home: {
      subtitle: 'Fast file tools — shorten links, PDF, images, audio and video — no sign-up.',
      featuredTitle: 'Download videos by link',
      featuredSubtitle: 'Paste the link, pick the resolution and download — with sound, no sign-up.',
      highlightsTitle: 'Highlights',
      toolCount: (count) => `${count} tools`,
    },
    popularTools: {
      title: '⭐ Popular tools',
    },
    footer: {
      license: 'License',
      privacy: 'Privacy',
      terms: 'Terms of use',
    },
    donate: {
      trigger: '☕ Support the project',
      message: 'Enjoying the site? A PIX (Brazilian instant payment) of any amount helps keep it online.',
      copy: 'Copy key',
      copied: 'Copied!',
    },
    loading: 'Loading…',
    season: {
      christmas: 'Merry Christmas!',
      newYear: (year) => `Happy ${year}!`,
    },
  },
};

/** Nomes de categoria (os 9 topos de navegação) são traduzidos — são
 * estrutura de navegação, não conteúdo de uma ferramenta específica (ver
 * ADR-064). `fallback` é o `category.label` de `tools.ts`, usado se algum
 * id de categoria não tiver entrada no dicionário (não deveria acontecer,
 * só por segurança). */
export function translateCategoryLabel(language: Language, categoryId: string, fallback: string): string {
  return TRANSLATIONS[language].categories[categoryId] ?? fallback;
}

export function getLanguage(): Language {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw === 'en' ? 'en' : DEFAULT_LANGUAGE;
  } catch {
    // localStorage bloqueado (modo privado/config do navegador) — mesmo
    // tratamento de favorites/history: degrada pro padrão, não quebra.
    return DEFAULT_LANGUAGE;
  }
}

export function setLanguage(language: Language): void {
  try {
    localStorage.setItem(STORAGE_KEY, language);
  } catch {
    // Mesmo caso acima — falha silenciosa.
  }
}
