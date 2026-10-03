import { useState } from 'react';
import { useLanguage } from '../context/useLanguage';
import './FileDropZone.css';

type FileDropZoneProps = {
  id: string;
  srLabel: string;
  accept: string;
  multiple?: boolean;
  disabled?: boolean;
  /** Texto mostrado no lugar de "ou arraste e solte aqui" quando já há arquivo(s) escolhido(s). */
  selectedLabel?: string;
  onChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
};

const TEXT = {
  pt: { chooseOne: 'Escolher um arquivo', chooseMany: 'Escolher arquivos', dropHint: 'ou arraste e solte aqui' },
  en: { chooseOne: 'Choose a file', chooseMany: 'Choose files', dropHint: 'or drag and drop here' },
};

/**
 * Zona de escolher/arrastar arquivo, reaproveitada pelos 11 formulários que
 * recebem arquivo (todos exceto o encurtador de links). O <input type=file>
 * nativo cobre a área inteira (position: absolute, opacity: 0) por cima do
 * conteúdo visual — arrastar um arquivo direto para um input de arquivo já
 * funciona nativamente em todo navegador moderno, sem DataTransfer manual;
 * os handlers de drag aqui só existem pra alternar a classe ".dragging".
 * Texto traduzido aqui mesmo (ADR-069) — um componente compartilhado por
 * ~33 formulários, então traduzir uma vez cobre todas as categorias.
 */
export function FileDropZone({ id, srLabel, accept, multiple, disabled, selectedLabel, onChange }: FileDropZoneProps) {
  const { language } = useLanguage();
  const t = TEXT[language];
  const [dragging, setDragging] = useState(false);

  return (
    <div
      className={`file-drop-zone${dragging ? ' dragging' : ''}${disabled ? ' disabled' : ''}`}
      onDragEnter={() => !disabled && setDragging(true)}
      onDragOver={(event) => event.preventDefault()}
      onDragLeave={() => setDragging(false)}
      onDrop={() => setDragging(false)}
    >
      <span className="file-drop-zone-icon" aria-hidden="true">
        📁
      </span>

      <label htmlFor={id} className="sr-only">
        {srLabel}
      </label>
      <input
        id={id}
        type="file"
        accept={accept}
        multiple={multiple}
        disabled={disabled}
        onChange={onChange}
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          opacity: 0,
          cursor: disabled ? 'not-allowed' : 'pointer',
        }}
      />

      <span className="file-drop-zone-button">{multiple ? t.chooseMany : t.chooseOne}</span>
      <p className="file-drop-zone-hint">{selectedLabel ?? t.dropHint}</p>
    </div>
  );
}
