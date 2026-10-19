import { getToolSeoContent } from '../seoContent';
import { CATEGORIES } from '../tools';
import { toolPath } from '../utils/routes';
import { ToolLink } from './ToolLink';
import './ToolAbout.css';

interface ToolAboutProps {
  categoryId: string;
  toolId: string;
  label: string;
}

function findTool(id: string) {
  const [categoryId, toolId] = id.split('/');
  const tool = CATEGORIES.find((c) => c.id === categoryId)?.tools.find((t) => t.id === toolId);
  return tool ? { path: toolPath(categoryId, toolId), label: tool.label, icon: tool.icon } : undefined;
}

/** Texto explicativo abaixo do formulário (ADR-075) — o mesmo markup é
 * gerado como HTML estático por `scripts/prerender-seo.mjs`, então este
 * componente precisa continuar puro (sem hooks/efeitos) pra funcionar com
 * `renderToStaticMarkup`. Não renderiza nada pra ferramenta sem conteúdo
 * cadastrado em `seoContent.ts`. */
export function ToolAbout({ categoryId, toolId, label }: ToolAboutProps) {
  const content = getToolSeoContent(categoryId, toolId);
  if (!content) return null;

  const related = content.related.map(findTool).filter((tool) => tool !== undefined);

  return (
    <section className="tool-about" aria-labelledby="tool-about-title">
      <h2 id="tool-about-title">Sobre: {label}</h2>
      {content.intro.map((paragraph) => (
        <p key={paragraph}>{paragraph}</p>
      ))}

      <h3>Como usar</h3>
      <ol className="tool-about-steps">
        {content.steps.map((step) => (
          <li key={step}>{step}</li>
        ))}
      </ol>

      <h3>Perguntas frequentes</h3>
      <dl className="tool-about-faq">
        {content.faq.map((item) => (
          <div key={item.question}>
            <dt>{item.question}</dt>
            <dd>{item.answer}</dd>
          </div>
        ))}
      </dl>

      {related.length > 0 && (
        <>
          <h3>Ferramentas relacionadas</h3>
          <ul className="tool-about-related">
            {related.map((tool) => (
              <li key={tool.path}>
                <ToolLink to={tool.path}>
                  <span aria-hidden="true">{tool.icon}</span> {tool.label}
                </ToolLink>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
