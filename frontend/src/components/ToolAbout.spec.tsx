import { render, screen } from '@testing-library/react';
import { renderToStaticMarkup } from 'react-dom/server';
import { getToolSeoContent } from '../seoContent';
import { ToolAbout } from './ToolAbout';

describe('ToolAbout', () => {
  it('renders intro, steps, FAQ and related tool links for a tool with content', () => {
    render(<ToolAbout content={getToolSeoContent('pdf', 'comprimir')!} label="Comprimir PDF" />);

    expect(screen.getByRole('heading', { level: 2, name: 'Sobre: Comprimir PDF' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Como usar' })).toBeInTheDocument();
    expect(screen.getByText('Qual nível devo escolher?')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Juntar PDFs/ })).toHaveAttribute('href', '/ferramentas/pdf/juntar');
  });

  it('renders to static markup for the build-time prerender', () => {
    const html = renderToStaticMarkup(<ToolAbout content={getToolSeoContent('pdf', 'juntar')!} label="Juntar PDFs" />);

    expect(html).toContain('<h2 id="tool-about-title">Sobre: Juntar PDFs</h2>');
    expect(html).toContain('href="/ferramentas/pdf/separar"');
  });
});
