# ADR-068 — Tradução EN do formulário da ferramenta (piloto: Links)

**Status:** aceito

## Contexto

ADR-067 traduziu o nome/subtítulo das ~90 ferramentas (visível fora delas: menu, busca, diretório, favoritos, histórico), mas deixou explicitamente de fora o texto de *dentro* do formulário de cada ferramenta — a parte maior do trabalho, que exige editar cada um dos 90 componentes individualmente. Esta ADR é a primeira rodada desse trabalho, usando a categoria "Links" (1 única ferramenta, Encurtar link) como piloto — estabelece o padrão de código antes de repetir em categorias maiores.

## Decisão

Dicionário de texto **co-locado no próprio arquivo do componente**, não num registro central — cada ferramenta tem seu próprio vocabulário (labels de campo, botão, mensagens), sem nada real pra compartilhar entre ferramentas diferentes:

```tsx
const TEXT = {
  pt: { heading: 'Encurtador de links', urlLabel: 'URL para encurtar', ... },
  en: { heading: 'Link shortener', urlLabel: 'URL to shorten', ... },
};

export function LinkShortenerForm() {
  const { language } = useLanguage(); // Context do ADR-067
  const t = TEXT[language];
  ...
}
```

`LinkShortenerForm.tsx` (`features/links/`) teve todo o texto visível trocado: título, label do campo (`sr-only`), placeholder, texto do botão (normal/carregando), título do `ShareButton`, e o fallback de erro genérico (`"Erro desconhecido"` → `"Unknown error"`).

**Fora de escopo, por limitação real, não por esquecimento**: a mensagem de erro principal (quando a API rejeita a URL, ex.: "Não é possível encurtar links para endereços internos/privados.") vem do **backend**, que não tem nenhuma infraestrutura de i18n — essa mensagem continua em português mesmo com o site em inglês. Resolver isso exigiria internacionalizar respostas de erro do backend, um projeto à parte, bem maior que esta ADR. Só o fallback local (`error` que não é um `Error` de verdade) foi traduzido, por ser inteiramente nosso.

## Motivo

Confirma que o Context introduzido no ADR-067 já é suficiente pra esse trabalho: nenhuma mudança em `App.tsx` foi necessária pra essa ferramenta ganhar tradução — só importar `useLanguage` dentro do próprio arquivo. Serve de modelo pras próximas categorias.

## Verificação

- `tsc --noEmit`/`oxlint`: limpos.
- Suíte completa do frontend sem regressão; `LinkShortenerForm.spec.tsx` ganhou um 4º teste cobrindo o fluxo em inglês (`<LanguageProvider>` com idioma `en` salvo no `localStorage`, formulário completo preenchido e enviado em inglês).
- Verificado num navegador real: título, subtítulo, placeholder e botão corretos em inglês; submissão funciona normalmente (erro de rede exibido é `"Failed to fetch"`, mensagem nativa do navegador por não haver backend rodando neste ambiente de verificação — não relacionado a esta ADR).

## Consequências

- Padrão de tradução de formulário estabelecido: dicionário `TEXT` co-locado, lido via `useLanguage()` do Context — toda próxima categoria repete esse molde.
- "Links" é agora a primeira (e, por ora, única) categoria com tradução completa de ponta a ponta (nome+subtítulo desde o ADR-067, formulário nesta ADR).
- As outras 8 categorias (89 ferramentas restantes) continuam com formulário só em PT — fica pra rodadas futuras, delimitadas por categoria, mesmo padrão desta ADR.
- Mensagens de erro vindas do backend continuam em PT independente do idioma do site — limitação conhecida, registrada aqui, não resolvida.
