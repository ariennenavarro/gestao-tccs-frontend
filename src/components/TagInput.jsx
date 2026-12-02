import { useState } from 'react';

export default function TagInput({ tags, onChange, placeholder = 'Digite e pressione Enter' }) {
  const [text, setText] = useState('');

  const add = (raw) => {
    const novas = raw
      .split(',')
      .map((t) => t.trim())
      .filter((t) => t && !tags.some((existing) => existing.toLowerCase() === t.toLowerCase()));
    if (novas.length) onChange([...tags, ...novas]);
    setText('');
  };

  const onKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      add(text);
    } else if (e.key === 'Backspace' && !text && tags.length) {
      onChange(tags.slice(0, -1));
    }
  };

  return (
    <div className="tag-input">
      {tags.map((tag) => (
        <span key={tag} className="tag">
          {tag}
          <button type="button" aria-label={`Remover ${tag}`} onClick={() => onChange(tags.filter((t) => t !== tag))}>
            ×
          </button>
        </span>
      ))}
      <input
        value={text}
        placeholder={tags.length ? '' : placeholder}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={onKeyDown}
        onBlur={() => text && add(text)}
      />
    </div>
  );
}
