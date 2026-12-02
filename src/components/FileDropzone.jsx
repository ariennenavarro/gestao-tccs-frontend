import { useRef, useState } from 'react';
import Icon from './Icon';
import { MAX_PDF_MB } from '../constants';

const formatSize = (bytes) =>
  bytes < 1024 * 1024 ? `${(bytes / 1024).toFixed(0)} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`;

const fileNameFromUrl = (url) => decodeURIComponent(url.split('/').pop());

export function validatePdf(file) {
  if (!file) return null;
  const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
  if (!isPdf) return 'Envie apenas arquivos PDF.';
  if (file.size > MAX_PDF_MB * 1024 * 1024) return `O arquivo deve ter no máximo ${MAX_PDF_MB} MB.`;
  return null;
}

export default function FileDropzone({ file, currentUrl, onFile, onRemoveCurrent, progress, error }) {
  const inputRef = useRef(null);
  const [dragging, setDragging] = useState(false);

  const handleFiles = (files) => {
    if (files?.length) onFile(files[0]);
  };

  if (file) {
    return (
      <div className="file-chip">
        <Icon name="pdf" size={30} />
        <div className="file-chip-info">
          <div className="file-chip-name">{file.name}</div>
          <div className="cell-sub">{formatSize(file.size)} · será enviado ao salvar</div>
          {progress !== null && progress !== undefined && (
            <div className="progress" aria-label={`Enviando ${progress}%`}>
              <div className="progress-bar" style={{ width: `${progress}%` }} />
            </div>
          )}
        </div>
        <button type="button" className="btn btn-sm" onClick={() => onFile(null)} disabled={progress != null}>
          Remover
        </button>
      </div>
    );
  }

  if (currentUrl) {
    return (
      <div className="file-chip">
        <Icon name="pdf" size={30} />
        <div className="file-chip-info">
          <div className="file-chip-name">{fileNameFromUrl(currentUrl)}</div>
          <a href={currentUrl} target="_blank" rel="noreferrer" className="cell-sub">
            Abrir arquivo atual
          </a>
        </div>
        <button type="button" className="btn btn-sm" onClick={() => inputRef.current.click()}>
          Substituir
        </button>
        <button type="button" className="btn btn-sm" onClick={onRemoveCurrent}>
          Remover
        </button>
        <input ref={inputRef} type="file" accept="application/pdf,.pdf" hidden onChange={(e) => handleFiles(e.target.files)} />
      </div>
    );
  }

  return (
    <>
      <div
        className={`dropzone ${dragging ? 'dragging' : ''} ${error ? 'invalid' : ''}`}
        role="button"
        tabIndex={0}
        onClick={() => inputRef.current.click()}
        onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && inputRef.current.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          handleFiles(e.dataTransfer.files);
        }}
      >
        <Icon name="upload" size={30} />
        <strong>Arraste o PDF aqui ou clique para selecionar</strong>
        <span className="field-hint">Apenas PDF, até {MAX_PDF_MB} MB</span>
      </div>
      <input ref={inputRef} type="file" accept="application/pdf,.pdf" hidden onChange={(e) => handleFiles(e.target.files)} />
    </>
  );
}
