import { useEffect, useMemo, useState } from 'react';
import DataTable from '../components/DataTable';
import Icon from '../components/Icon';
import { ConfirmDialog, EmptyState, Field, Loading, Modal, PageHeader, SearchInput } from '../components/ui';
import { useData } from '../context/DataContext';
import { useToast } from '../context/ToastContext';
import { useDebounce } from '../hooks/useDebounce';
import { entities } from './entities.config';
import { normalize } from '../utils/normalize';

function EntityForm({ config, data, item, onClose, onSaved }) {
  const fields = config.fields(data);
  const [values, setValues] = useState(() =>
    Object.fromEntries(fields.map((f) => [f.name, item?.[f.name] ?? '']))
  );
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const toast = useToast();

  const validate = () => {
    const errs = {};
    fields.forEach((f) => {
      if (f.required && String(values[f.name]).trim() === '') errs[f.name] = 'Campo obrigatório.';
    });
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setSaving(true);
    try {
      const payload = Object.fromEntries(
        fields.map((f) => [f.name, f.type === 'select' ? Number(values[f.name]) : values[f.name].trim()])
      );
      if (item) await config.api.update(item.id, payload);
      else await config.api.create(payload);
      toast.success(`${config.singular[0].toUpperCase()}${config.singular.slice(1)} ${item ? 'atualizado(a)' : 'cadastrado(a)'} com sucesso.`);
      onSaved();
    } catch (err) {
      if (err.data && typeof err.data === 'object') {
        setErrors(Object.fromEntries(Object.entries(err.data).map(([k, v]) => [k, [].concat(v).join(' ')])));
      }
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      title={item ? `Editar ${config.singular}` : `Novo ${config.singular}`}
      onClose={onClose}
      footer={
        <>
          <button className="btn" onClick={onClose} type="button">
            Cancelar
          </button>
          <button className="btn btn-primary" type="submit" form="entity-form" disabled={saving}>
            {saving ? 'Salvando...' : 'Salvar'}
          </button>
        </>
      }
    >
      <form id="entity-form" className="form-grid" onSubmit={handleSubmit} noValidate>
        {fields.map((f, i) => (
          <Field key={f.name} label={f.label} required={f.required} error={errors[f.name]}>
            {f.type === 'select' ? (
              <select
                className={`select ${errors[f.name] ? 'invalid' : ''}`}
                value={values[f.name]}
                onChange={(e) => setValues({ ...values, [f.name]: e.target.value })}
              >
                <option value="">Selecione...</option>
                {f.options.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            ) : (
              <input
                className={`input ${errors[f.name] ? 'invalid' : ''}`}
                value={values[f.name]}
                maxLength={f.maxLength}
                autoFocus={i === 0}
                onChange={(e) => setValues({ ...values, [f.name]: e.target.value })}
              />
            )}
          </Field>
        ))}
      </form>
    </Modal>
  );
}

export default function EntityPage({ entity }) {
  const config = entities[entity];
  const data = useData();
  const toast = useToast();
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search);
  const [serverResults, setServerResults] = useState(null);
  const [searching, setSearching] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [deletingLoading, setDeletingLoading] = useState(false);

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

  const columns = [
    ...config.columns({ ...data, tccCount }),
    {
      key: 'acoes',
      label: '',
      isAction: true,
      render: (item) => (
        <>
          <button className="btn btn-icon" aria-label="Editar" title="Editar" onClick={() => setEditing(item)}>
            <Icon name="edit" />
          </button>
          <button className="btn btn-icon danger" aria-label="Excluir" title="Excluir" onClick={() => setDeleting(item)}>
            <Icon name="trash" />
          </button>
        </>
      ),
    },
  ];

  const refresh = async () => {
    await data.reload();
    if (serverResults && debouncedSearch.trim()) {
      setServerResults(await config.api.list({ search: debouncedSearch.trim() }));
    }
  };

  const confirmDelete = async () => {
    setDeletingLoading(true);
    try {
      await config.api.remove(deleting.id);
      toast.success(`"${deleting.nome}" foi excluído(a).`);
      setDeleting(null);
      await refresh();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setDeletingLoading(false);
    }
  };

  return (
    <>
      <PageHeader title={config.title} description={config.description}>
        <button className="btn btn-primary" onClick={() => setEditing({})}>
          <Icon name="plus" /> Novo {config.singular}
        </button>
      </PageHeader>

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

      {editing && (
        <EntityForm
          config={config}
          data={data}
          item={editing.id ? editing : null}
          onClose={() => setEditing(null)}
          onSaved={async () => {
            setEditing(null);
            await refresh();
          }}
        />
      )}

      {deleting && (
        <ConfirmDialog
          title={`Excluir ${config.singular}?`}
          message={
            <>
              Tem certeza que deseja excluir <strong>{deleting.nome}</strong>? {config.deleteWarning} Essa ação não pode
              ser desfeita.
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
