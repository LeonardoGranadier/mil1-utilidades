import { useState } from 'react';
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

/**
 * Zona de escolher/arrastar arquivo, reaproveitada pelos 11 formulários que
 * recebem arquivo (todos exceto o encurtador de links). O <input type=file>
 * nativo cobre a área inteira (position: absolute, opacity: 0) por cima do
 * conteúdo visual — arrastar um arquivo direto para um input de arquivo já
 * funciona nativamente em todo navegador moderno, sem DataTransfer manual;
 * os handlers de drag aqui só existem pra alternar a classe ".dragging".
 */
export function FileDropZone({ id, srLabel, accept, multiple, disabled, selectedLabel, onChange }: FileDropZoneProps) {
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

      <span className="file-drop-zone-button">Escolher {multiple ? 'arquivos' : 'um arquivo'}</span>
      <p className="file-drop-zone-hint">{selectedLabel ?? 'ou arraste e solte aqui'}</p>
    </div>
  );
}
