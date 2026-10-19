import { render, screen } from '@testing-library/react';
import { renderToStaticMarkup } from 'react-dom/server';
import { ToolAbout } from './ToolAbout';

describe('ToolAbout', () => {
  it('renders intro, steps, FAQ and related tool links for a tool with content', () => {
    render(<ToolAbout categoryId="pdf" toolId="comprimir" label="Comprimir PDF" />);

    expect(screen.getByRole('heading', { level: 2, name: 'Sobre: Comprimir PDF' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Como usar' })).toBeInTheDocument();
    expect(screen.getByText('Qual nível devo escolher?')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Juntar PDFs/ })).toHaveAttribute('href', '/ferramentas/pdf/juntar');
  });

  it('renders nothing for a tool without content', () => {
    const { container } = render(<ToolAbout categoryId="links" toolId="encurtar" label="Encurtar link" />);

    expect(container).toBeEmptyDOMElement();
  });

  it('renders to static markup for the build-time prerender', () => {
    const html = renderToStaticMarkup(<ToolAbout categoryId="pdf" toolId="juntar" label="Juntar PDFs" />);

    expect(html).toContain('<h2 id="tool-about-title">Sobre: Juntar PDFs</h2>');
    expect(html).toContain('href="/ferramentas/pdf/separar"');
  });
});
