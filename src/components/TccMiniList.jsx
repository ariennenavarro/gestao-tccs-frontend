import { Link } from 'react-router-dom';
import { useData } from '../context/DataContext';
import { StatusBadge } from './ui';

export default function TccMiniList({ tccs, extra, empty = 'Nenhum TCC.' }) {
  const { maps } = useData();

  if (tccs.length === 0) return <p className="cell-sub" style={{ margin: 0, padding: '8px 20px 20px' }}>{empty}</p>;

  return (
    <ul className="mini-list">
      {tccs.map((t) => (
        <li key={t.id}>
          <Link to={`/tccs/${t.id}`} className="mini-item">
            <div style={{ minWidth: 0 }}>
              <div className="cell-title mini-title">{t.titulo}</div>
              <div className="cell-sub">
                {maps.alunos[t.aluno]?.nome} · {t.tipo_display}
                {t.semestre_letivo_defesa && ` · ${t.semestre_letivo_defesa}`}
              </div>
            </div>
            <div className="mini-right">
              {extra?.(t)}
              <StatusBadge status={t.status} />
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
