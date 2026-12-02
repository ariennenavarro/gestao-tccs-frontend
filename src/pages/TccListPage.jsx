import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { tccsApi } from '../api/client';
import DataTable from '../components/DataTable';
import Icon from '../components/Icon';
import StatusSelect, { useStatusChange } from '../components/StatusSelect';
import { ConfirmDialog, EmptyState, Loading, PageHeader, SearchInput } from '../components/ui';
import { SEMESTRES, STATUS, TIPOS } from '../constants';
import { useData } from '../context/DataContext';
import { useToast } from '../context/ToastContext';
import { useDebounce } from '../hooks/useDebounce';

const FILTER_KEYS = ['status', 'tipo', 'semestre', 'orientador', 'curso', 'aluno'];

export default function TccListPage() {
  const { maps, cursos, professores, reload } = useData();
  const toast = useToast();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const [search, setSearch] = useState(params.get('q') || '');
  const debouncedSearch = useDebounce(search);
  const [tccs, setTccs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [deletingLoading, setDeletingLoading] = useState(false);

  const filters = Object.fromEntries(FILTER_KEYS.map((k) => [k, params.get(k) || '']));

  const setFilter = (key, value) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
  };

  const clearFilters = () => {
    setSearch('');
    setParams({}, { replace: true });
  };

  useEffect(() => {
    const next = new URLSearchParams(params);
    if (debouncedSearch) next.set('q', debouncedSearch);
    else next.delete('q');
    setParams(next, { replace: true });

    let active = true;
    setLoading(true);
    tccsApi
      .list({ search: debouncedSearch.trim() })
      .then((data) => {
        if (!active) return;
        setTccs(data);
        setError(null);
      })
      .catch((err) => active && setError(err.message))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [debouncedSearch]);

  const updateTcc = (updated) => {
    setTccs((list) => list.map((t) => (t.id === updated.id ? updated : t)));
    reload(['tccs']);
  };

  const { change, pendingId } = useStatusChange(updateTcc);

  const filtered = useMemo(
    () =>
      tccs.filter(
        (t) =>
          (!filters.status || t.status === filters.status) &&
          (!filters.tipo || t.tipo === filters.tipo) &&
          (!filters.semestre || t.semestre_letivo_defesa === filters.semestre) &&
          (!filters.orientador || String(t.orientador) === filters.orientador) &&
          (!filters.aluno || String(t.aluno) === filters.aluno) &&
          (!filters.curso || String(maps.alunos[t.aluno]?.curso) === filters.curso)
      ),
    [tccs, filters.status, filters.tipo, filters.semestre, filters.orientador, filters.aluno, filters.curso, maps]
  );

  const activeFilters = FILTER_KEYS.filter((k) => filters[k]).length + (search ? 1 : 0);

  const confirmDelete = async () => {
    setDeletingLoading(true);
    try {
      await tccsApi.remove(deleting.id);
      setTccs((list) => list.filter((t) => t.id !== deleting.id));
      reload(['tccs']);
      toast.success('TCC excluído.');
      setDeleting(null);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setDeletingLoading(false);
    }
  };

  const columns = [
    {
      key: 'titulo',
      label: 'Trabalho',
      render: (t) => (
        <div>
          <div className="cell-title">{t.titulo}</div>
          <div className="cell-sub">
            {maps.alunos[t.aluno]?.nome || '—'} · {maps.cursos[maps.alunos[t.aluno]?.curso]?.sigla || ''}
          </div>
        </div>
      ),
    },
    {
      key: 'orientador',
      label: 'Orientador',
      sortValue: (t) => maps.professores[t.orientador]?.nome,
      render: (t) => maps.professores[t.orientador]?.nome || '—',
    },
    { key: 'tipo', label: 'Tipo', sortValue: (t) => t.tipo_display, render: (t) => t.tipo_display },
    {
      key: 'semestre_letivo_defesa',
      label: 'Defesa',
      render: (t) => <span className="mono">{t.semestre_letivo_defesa || '—'}</span>,
    },
    {
      key: 'status',
      label: 'Status',
      stopClick: true,
      render: (t) => <StatusSelect tcc={t} onChange={change} disabled={pendingId === t.id} />,
    },
    {
      key: 'arquivo',
      label: 'PDF',
      stopClick: true,
      sortValue: (t) => (t.arquivo ? 1 : 0),
      render: (t) =>
        t.arquivo ? (
          <a href={t.arquivo} target="_blank" rel="noreferrer" title="Abrir PDF">
            <Icon name="pdf" size={22} />
          </a>
        ) : (
          <span className="cell-sub">—</span>
        ),
    },
    {
      key: 'acoes',
      label: '',
      isAction: true,
      render: (t) => (
        <>
          <Link className="btn btn-icon" to={`/tccs/${t.id}/editar`} title="Editar" aria-label="Editar">
            <Icon name="edit" />
          </Link>
          <button className="btn btn-icon danger" title="Excluir" aria-label="Excluir" onClick={() => setDeleting(t)}>
            <Icon name="trash" />
          </button>
        </>
      ),
    },
  ];

  const orientadoresOrdenados = [...professores].sort((a, b) => a.nome.localeCompare(b.nome));

  return (
    <>
      <PageHeader title="Trabalhos de Conclusão de Curso" description="Consulte, filtre e acompanhe o andamento dos TCCs.">
        <Link className="btn btn-primary" to="/tccs/novo">
          <Icon name="plus" /> Cadastrar TCC
        </Link>
      </PageHeader>

      {error && <div className="alert">{error}</div>}

      <section className="card">
        <div className="toolbar">
          <SearchInput value={search} onChange={setSearch} placeholder="Buscar por título ou resumo..." />
          {activeFilters > 0 && (
            <button className="btn btn-ghost btn-sm" onClick={clearFilters}>
              Limpar filtros
            </button>
          )}
          <span className="toolbar-info">
            {filtered.length} de {tccs.length} {debouncedSearch ? 'encontrados' : 'TCCs'}
          </span>
        </div>
        <div className="toolbar toolbar-filters">
          <Icon name="filter" className="toolbar-filter-icon" />
          <select className="select" value={filters.status} onChange={(e) => setFilter('status', e.target.value)} aria-label="Status">
            <option value="">Todos os status</option>
            {STATUS.map((s) => (
              <option key={s.value} value={s.value}>{s.label}</option>
            ))}
          </select>
          <select className="select" value={filters.tipo} onChange={(e) => setFilter('tipo', e.target.value)} aria-label="Tipo">
            <option value="">Todos os tipos</option>
            {TIPOS.map((t) => (
              <option key={t.value} value={t.value}>{t.label}</option>
            ))}
          </select>
          <select className="select" value={filters.semestre} onChange={(e) => setFilter('semestre', e.target.value)} aria-label="Semestre">
            <option value="">Qualquer semestre</option>
            {SEMESTRES.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
          <select className="select" value={filters.curso} onChange={(e) => setFilter('curso', e.target.value)} aria-label="Curso">
            <option value="">Todos os cursos</option>
            {cursos.map((c) => (
              <option key={c.id} value={c.id}>{c.sigla} · {c.nome}</option>
            ))}
          </select>
          <select className="select" value={filters.orientador} onChange={(e) => setFilter('orientador', e.target.value)} aria-label="Orientador">
            <option value="">Todos os orientadores</option>
            {orientadoresOrdenados.map((p) => (
              <option key={p.id} value={p.id}>{p.nome}</option>
            ))}
          </select>
          {filters.aluno && (
            <span className="badge badge-neutral">
              Aluno: {maps.alunos[filters.aluno]?.nome}
              <button className="btn-icon" style={{ border: 'none', background: 'none', cursor: 'pointer' }} onClick={() => setFilter('aluno', '')} aria-label="Remover filtro de aluno">×</button>
            </span>
          )}
        </div>

        {loading ? (
          <Loading text="Carregando TCCs..." />
        ) : (
          <DataTable
            columns={columns}
            rows={filtered}
            initialSort={{ key: 'titulo', dir: 'asc' }}
            onRowClick={(t) => navigate(`/tccs/${t.id}`)}
            empty={
              <EmptyState icon="tcc" title="Nenhum TCC encontrado">
                Ajuste a busca ou os filtros para ver mais resultados.
              </EmptyState>
            }
          />
        )}
      </section>

      {deleting && (
        <ConfirmDialog
          title="Excluir TCC?"
          message={
            <>
              O trabalho <strong>{deleting.titulo}</strong> e o PDF anexado serão removidos. Essa ação não pode ser desfeita.
            </>
          }
          loading={deletingLoading}
          onConfirm={confirmDelete}
          onCancel={() => setDeleting(null)}
        />
      )}
    </>
  );
}

