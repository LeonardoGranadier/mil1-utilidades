import { render, screen } from '@testing-library/react';
import { LanguageProvider } from '../context/LanguageProvider';
import { FileDropZone } from './FileDropZone';

describe('FileDropZone', () => {
  afterEach(() => {
    localStorage.clear();
  });

  it('shows the Portuguese prompt by default, singular and plural', () => {
    const { rerender } = render(<FileDropZone id="f" srLabel="Arquivo" accept="*" onChange={() => {}} />);
    expect(screen.getByText('Escolher um arquivo')).toBeInTheDocument();
    expect(screen.getByText('ou arraste e solte aqui')).toBeInTheDocument();

    rerender(<FileDropZone id="f" srLabel="Arquivo" accept="*" multiple onChange={() => {}} />);
    expect(screen.getByText('Escolher arquivos')).toBeInTheDocument();
  });

  it('shows the English prompt when the language is EN', () => {
    localStorage.setItem('mil1:language', 'en');
    render(
      <LanguageProvider>
        <FileDropZone id="f" srLabel="File" accept="*" multiple onChange={() => {}} />
      </LanguageProvider>,
    );

    expect(screen.getByText('Choose files')).toBeInTheDocument();
    expect(screen.getByText('or drag and drop here')).toBeInTheDocument();
  });

  it('shows the selected file name instead of the drop hint', () => {
    render(<FileDropZone id="f" srLabel="Arquivo" accept="*" selectedLabel="foto.png" onChange={() => {}} />);
    expect(screen.getByText('foto.png')).toBeInTheDocument();
    expect(screen.queryByText('ou arraste e solte aqui')).not.toBeInTheDocument();
  });
});
