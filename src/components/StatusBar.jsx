import { STATUS } from '../constants';

export default function StatusBar({ tccs }) {
  const total = tccs.length;
  const contagem = STATUS.map((s) => ({ ...s, total: tccs.filter((t) => t.status === s.value).length }));

  if (total === 0) return <p className="cell-sub">Nenhum TCC.</p>;

  return (
    <div>
      <div className="status-bar" role="img" aria-label={contagem.map((s) => `${s.label}: ${s.total}`).join(', ')}>
        {contagem
          .filter((s) => s.total > 0)
          .map((s) => (
            <span
              key={s.value}
              style={{ width: `${(s.total / total) * 100}%`, background: `var(--st-${s.tone})` }}
              title={`${s.label}: ${s.total}`}
            />
          ))}
      </div>
      <div className="legend">
        {contagem.map((s) => (
          <span key={s.value}>
            <span className="legend-dot" style={{ background: `var(--st-${s.tone})` }} />
            {s.label} <strong style={{ color: 'var(--text)' }}>{s.total}</strong>
          </span>
        ))}
      </div>
    </div>
  );
}
