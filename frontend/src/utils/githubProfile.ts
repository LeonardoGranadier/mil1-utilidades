export interface GithubRepo {
  name: string;
  description: string;
  language: string | null;
  stars: number;
}

export interface GithubProfile {
  login: string;
  name: string;
  bio: string;
  avatar: string | null;
  organization: boolean;
  since: string;
  followers: number;
  publicRepos: number;
  /** Próprios, sem as cópias de outros projetos, do mais popular ao menos. */
  repos: GithubRepo[];
  /** Quantos repositórios foram lidos, de `publicRepos`. */
  read: number;
  languages: { name: string; count: number }[];
}

export function parseGithubUser(text: string): string | null {
  const clean = text
    .trim()
    .replace(/^(https?:\/\/)?(www\.)?github\.com\//i, '')
    .replace(/^@/, '')
    .replace(/\/.*$/, '');
  return /^[a-z\d](?:-?[a-z\d]){0,38}$/i.test(clean) ? clean : null;
}

export function parseGithub(rawUser: unknown, rawRepos: unknown): GithubProfile {
  const user = (rawUser ?? {}) as Record<string, unknown>;
  if (typeof user.login !== 'string' || typeof user.created_at !== 'string' || !Array.isArray(rawRepos)) {
    throw new Error('Unexpected GitHub format');
  }
  const text = (value: unknown) => (typeof value === 'string' ? value.trim() : '');
  const count = (value: unknown) => (typeof value === 'number' ? value : 0);
  const repos = (rawRepos as Record<string, unknown>[])
    .filter(({ fork }) => !fork)
    .map((repo) => ({
      name: text(repo.name),
      description: text(repo.description),
      language: text(repo.language) || null,
      stars: count(repo.stargazers_count),
    }))
    .sort((a, b) => b.stars - a.stars);
  const languages = new Map<string, number>();
  for (const { language } of repos) if (language) languages.set(language, (languages.get(language) ?? 0) + 1);
  const avatar = text(user.avatar_url);
  return {
    login: user.login,
    name: text(user.name),
    bio: text(user.bio),
    avatar: avatar.startsWith('https://avatars.githubusercontent.com/') ? avatar : null,
    organization: user.type === 'Organization',
    since: user.created_at,
    followers: count(user.followers),
    publicRepos: count(user.public_repos),
    repos,
    read: rawRepos.length,
    languages: [...languages].map(([name, total]) => ({ name, count: total })).sort((a, b) => b.count - a.count),
  };
}
