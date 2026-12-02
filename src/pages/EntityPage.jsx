import { useEffect, useMemo, useState } from 'react';
import DataTable from '../components/DataTable';
import { EmptyState, Loading, PageHeader, SearchInput } from '../components/ui';
import { useData } from '../context/DataContext';
import { useToast } from '../context/ToastContext';
import { useDebounce } from '../hooks/useDebounce';
import { entities } from './entities.config';
import { normalize } from '../utils/normalize';

export default function EntityPage({ entity }) {
  const config = entities[entity];
  const data = useData();
  const toast = useToast();
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search);
  const [serverResults, setServerResults] = useState(null);
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    if (!config.serverSearch || !debouncedSearch.trim()) {
      setServerResults(null);
      return;
    }
    let active = true;
    setSearching(true);
    config.api
      .list({ search: debouncedSearch.trim() })
      .then((result) => active && setServerResults(result))
      .catch((err) => active && toast.error(err.message))
      .finally(() => active && setSearching(false));
    return () => {
      active = false;
    };
  }, [debouncedSearch, config]);

  const allItems = data[config.dataKey];

  const rows = useMemo(() => {
    if (config.serverSearch) return serverResults ?? allItems;
    const term = normalize(debouncedSearch.trim());
    if (!term) return allItems;
    return allItems.filter((item) => config.searchFields.some((f) => normalize(item[f]).includes(term)));
  }, [config, serverResults, allItems, debouncedSearch]);

  const tccCount = useMemo(() => {
    const count = { aluno: {}, orientador: {} };
    data.tccs.forEach((t) => {
      count.aluno[t.aluno] = (count.aluno[t.aluno] || 0) + 1;
      count.orientador[t.orientador] = (count.orientador[t.orientador] || 0) + 1;
    });
    return count;
  }, [data.tccs]);

  const columns = config.columns({ ...data, tccCount });

  return (
    <>
      <PageHeader title={config.title} description={config.description} />

      {data.error && <div className="alert">{data.error}</div>}

      <section className="card">
        <div className="toolbar">
          <SearchInput value={search} onChange={setSearch} placeholder={config.searchPlaceholder} />
          <span className="toolbar-info">
            {searching ? 'Buscando...' : `${rows.length} registro(s)`}
            {config.serverSearch && debouncedSearch && !searching && ' · busca na API'}
          </span>
        </div>

        {data.loading ? (
          <Loading />
        ) : (
          <DataTable
            columns={columns}
            rows={rows}
            initialSort={{ key: 'nome', dir: 'asc' }}
            empty={
              <EmptyState title="Nenhum resultado encontrado">
                {search ? `Nada corresponde a "${search}".` : 'Ainda não há registros cadastrados.'}
              </EmptyState>
            }
          />
        )}
      </section>

    </>
  );
}
