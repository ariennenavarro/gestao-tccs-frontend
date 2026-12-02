import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { normalize } from '../utils/normalize';

export default function Combobox({ options, value, onChange, placeholder = 'Digite para buscar...', invalid, clearable }) {
  const selected = options.find((o) => String(o.value) === String(value));
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [highlight, setHighlight] = useState(0);
  const rootRef = useRef(null);
  const listId = useId();

  const filtered = useMemo(() => {
    const term = normalize(query);
    const list = term
      ? options.filter((o) => normalize(o.label).includes(term) || normalize(o.sub).includes(term))
      : options;
    return list.slice(0, 50);
  }, [options, query]);

  useEffect(() => {
    const onClickOutside = (e) => {
      if (rootRef.current && !rootRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, []);

  const choose = (option) => {
    onChange(option ? option.value : '');
    setQuery('');
    setOpen(false);
  };

  const onKeyDown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setOpen(true);
      setHighlight((h) => Math.min(h + 1, filtered.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlight((h) => Math.max(h - 1, 0));
    } else if (e.key === 'Enter' && open) {
      e.preventDefault();
      if (filtered[highlight]) choose(filtered[highlight]);
    } else if (e.key === 'Escape') {
      setOpen(false);
    }
  };

  return (
    <div className="combobox" ref={rootRef}>
      <input
        className={`input ${invalid ? 'invalid' : ''}`}
        role="combobox"
        aria-expanded={open}
        aria-controls={listId}
        value={open ? query : selected?.label || ''}
        placeholder={selected && open ? selected.label : placeholder}
        onFocus={() => {
          setOpen(true);
          setHighlight(0);
        }}
        onChange={(e) => {
          setQuery(e.target.value);
          setOpen(true);
          setHighlight(0);
        }}
        onKeyDown={onKeyDown}
      />
      {clearable && selected && !open && (
        <button
          type="button"
          className="btn btn-icon btn-sm search-clear"
          aria-label="Limpar"
          onClick={() => choose(null)}
          style={{ position: 'absolute', right: 4, top: '50%', transform: 'translateY(-50%)' }}
        >
          ×
        </button>
      )}
      {open && (
        <ul className="combobox-list" id={listId} role="listbox">
          {filtered.length === 0 && <li className="combobox-empty">Nenhuma opção encontrada.</li>}
          {filtered.map((o, i) => (
            <li
              key={o.value}
              role="option"
              aria-selected={String(o.value) === String(value)}
              className={`combobox-option ${i === highlight ? 'highlighted' : ''}`}
              onMouseEnter={() => setHighlight(i)}
              onMouseDown={(e) => {
                e.preventDefault();
                choose(o);
              }}
            >
              {o.label}
              {o.sub && <small>{o.sub}</small>}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
