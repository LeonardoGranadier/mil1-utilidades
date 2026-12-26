import { useLanguage } from '../../context/useLanguage';
import { getGithubProfile } from '../../services/publicData';
import { parseGithubUser } from '../../utils/githubProfile';
import { Facts, LookupForm } from './LookupForm';

const TEXT = {
  pt: {
    locale: 'pt-BR',
    heading: 'Perfil do GitHub',
    label: 'Usuário ou organização',
    placeholder: 'Ex.: octocat',
    invalid: 'Digite um nome de usuário do GitHub, como octocat.',
    unknown: 'Não existe esse usuário no GitHub.',
    limit: 'O GitHub permite poucas consultas por hora em cada rede, e o limite acabou. Tente de novo mais tarde.',
    since: 'No GitHub desde',
    followers: 'Seguidores',
    repos: 'Repositórios públicos',
    languages: 'Linguagens mais usadas',
    count: (count: number) => (count === 1 ? '1 repositório' : `${count} repositórios`),
    popular: 'Mais populares',
    stars: (stars: string) => `★ ${stars}`,
    partial: (read: number) => `Linguagens e populares consideram só os ${read} repositórios atualizados mais recentemente.`,
    page: 'Ver no GitHub',
    hint: 'Dados públicos do GitHub, que recebe o nome digitado. Cópias (forks) de projetos de outras pessoas não entram nas linguagens nem na lista.',
  },
  en: {
    locale: 'en-US',
    heading: 'GitHub profile',
    label: 'User or organization',
    placeholder: 'E.g. octocat',
    invalid: 'Type a GitHub username, such as octocat.',
    unknown: 'There is no such user on GitHub.',
    limit: 'GitHub allows few lookups per hour from each network, and the limit was reached. Try again later.',
    since: 'On GitHub since',
    followers: 'Followers',
    repos: 'Public repositories',
    languages: 'Most used languages',
    count: (count: number) => (count === 1 ? '1 repository' : `${count} repositories`),
    popular: 'Most popular',
    stars: (stars: string) => `★ ${stars}`,
    partial: (read: number) => `Languages and most popular only consider the ${read} most recently updated repositories.`,
    page: 'See on GitHub',
    hint: 'Public data from GitHub, which receives the name you type. Forks of projects by other people do not count in the languages or in the list.',
  },
};

export function GithubProfileForm() {
  const { language } = useLanguage();
  const t = TEXT[language];
  const number = (value: number) => value.toLocaleString(t.locale);

  return (
    <LookupForm
      id="github-user"
      heading={t.heading}
      label={t.label}
      placeholder={t.placeholder}
      invalid={t.invalid}
      hint={t.hint}
      parse={parseGithubUser}
      load={getGithubProfile}
    >
      {(data) =>
        typeof data === 'string' ? (
          <p role="status">{t[data]}</p>
        ) : (
          <div className="lookup-result">
            <div className="lookup-person">
              {data.avatar && <img src={data.avatar} alt="" referrerPolicy="no-referrer" />}
              <h4>
                {data.name || data.login}
                <small>@{data.login}</small>
              </h4>
            </div>
            {data.bio && <p>{data.bio}</p>}
            <Facts
              items={[
                [t.since, new Date(data.since).toLocaleDateString(t.locale, { month: 'long', year: 'numeric' })],
                [t.followers, number(data.followers)],
                [t.repos, number(data.publicRepos)],
              ]}
            />
            {data.languages.length > 0 && (
              <>
                <h5>{t.languages}</h5>
                <Facts items={data.languages.slice(0, 6).map(({ name, count }) => [name, t.count(count)])} />
              </>
            )}
            {data.repos.length > 0 && (
              <>
                <h5>{t.popular}</h5>
                <ul className="lookup-list">
                  {data.repos.slice(0, 6).map((repo) => (
                    <li key={repo.name}>
                      <a href={`https://github.com/${data.login}/${repo.name}`} target="_blank" rel="noreferrer">
                        {repo.name}
                      </a>{' '}
                      {t.stars(number(repo.stars))}
                      <small>{[repo.language, repo.description].filter(Boolean).join(' · ')}</small>
                    </li>
                  ))}
                </ul>
              </>
            )}
            {data.read < data.publicRepos && <p>{t.partial(data.read)}</p>}
            <p>
              <a href={`https://github.com/${data.login}`} target="_blank" rel="noreferrer">
                {t.page}
              </a>
            </p>
          </div>
        )
      }
    </LookupForm>
  );
}
