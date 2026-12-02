import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useStatusChange } from '../components/StatusSelect';
import { Loading, PageHeader, SearchInput, StatusBadge } from '../components/ui';
import { SEMESTRES, STATUS } from '../constants';
import { useData } from '../context/DataContext';
import { normalize } from '../utils/normalize';

export default function BoardPage() {
  const { tccs, maps, loading, reload } = useData();
  const [localTccs, setLocalTccs] = useState(null);
  const [dragId, setDragId] = useState(null);
  const [overColumn, setOverColumn] = useState(null);
  const [search, setSearch] = useState('');
  const [semestre, setSemestre] = useState('');

  const list = localTccs ?? tccs;

  const { change } = useStatusChange((updated) => {
    setLocalTccs((current) => (current ?? tccs).map((t) => (t.id === updated.id ? updated : t)));
    reload(['tccs']).then(() => setLocalTccs(null));
  });

  const visible = useMemo(() => {
    const term = normalize(search);
    return list.filter(
      (t) =>
        (!semestre || t.semestre_letivo_defesa === semestre) &&
        (!term ||
          normalize(t.titulo).includes(term) ||
          normalize(maps.alunos[t.aluno]?.nome).includes(term) ||
          normalize(maps.professores[t.orientador]?.nome).includes(term))
    );
  }, [list, search, semestre, maps]);

  const onDrop = (status) => {
    const tcc = list.find((t) => t.id === dragId);
    setOverColumn(null);
    setDragId(null);
    if (!tcc || tcc.status === status) return;
    setLocalTccs(list.map((t) => (t.id === tcc.id ? { ...t, status } : t)));
    change(tcc, status);
  };

  if (loading) return <Loading />;

  return (
    <>
      <PageHeader title="Quadro de status" description="Arraste um card para outra coluna para alterar o status do TCC.">
        <SearchInput value={search} onChange={setSearch} placeholder="Filtrar por título, aluno ou orientador..." />
        <select className="select" style={{ width: 'auto' }} value={semestre} onChange={(e) => setSemestre(e.target.value)} aria-label="Semestre">
          <option value="">Todos os semestres</option>
          {SEMESTRES.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </PageHeader>

      <div className="board">
        {STATUS.map((s) => {
          const cards = visible.filter((t) => t.status === s.value);
          return (
            <section
              key={s.value}
              className={`column ${overColumn === s.value ? 'drop-target' : ''}`}
              onDragOver={(e) => {
                e.preventDefault();
                setOverColumn(s.value);
              }}
              onDragLeave={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget)) setOverColumn(null);
              }}
              onDrop={() => onDrop(s.value)}
              aria-label={s.label}
            >
              <div className="column-header">
                <StatusBadge status={s.value} />
                <span className="column-count">{cards.length}</span>
              </div>
              <div className="column-body">
                {cards.map((t) => (
                  <article
                    key={t.id}
                    className={`kcard ${dragId === t.id ? 'dragging' : ''}`}
                    draggable
                    onDragStart={() => setDragId(t.id)}
                    onDragEnd={() => {
                      setDragId(null);
                      setOverColumn(null);
                    }}
                  >
                    <Link to={`/tccs/${t.id}`} className="kcard-title" style={{ display: 'block', color: 'var(--text)' }}>
                      {t.titulo}
                    </Link>
                    <div className="cell-sub" style={{ marginBottom: 8 }}>{maps.alunos[t.aluno]?.nome}</div>
                    <div className="kcard-meta">
                      <span>{maps.professores[t.orientador]?.nome}</span>
                      <span className="mono">{t.semestre_letivo_defesa || '—'}</span>
                    </div>
                  </article>
                ))}
                {cards.length === 0 && <div className="cell-sub" style={{ padding: '20px 4px', textAlign: 'center' }}>Nenhum TCC</div>}
              </div>
            </section>
          );
        })}
      </div>
    </>
  );
}
