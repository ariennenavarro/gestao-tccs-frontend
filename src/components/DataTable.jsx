import { useEffect, useMemo, useState } from 'react';

const collator = new Intl.Collator('pt-BR', { numeric: true, sensitivity: 'base' });

function pageNumbers(current, total) {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const pages = new Set([1, total, current - 1, current, current + 1]);
  const list = [...pages].filter((p) => p >= 1 && p <= total).sort((a, b) => a - b);
  const result = [];
  list.forEach((p, i) => {
    if (i > 0 && p - list[i - 1] > 1) result.push('…');
    result.push(p);
  });
  return result;
}

export default function DataTable({ columns, rows, pageSize = 10, initialSort, onRowClick, empty }) {
  const [sort, setSort] = useState(initialSort || null);
  const [page, setPage] = useState(1);

  const sorted = useMemo(() => {
    if (!sort) return rows;
    const column = columns.find((c) => c.key === sort.key);
    const getValue = column?.sortValue || ((row) => row[sort.key]);
    return [...rows].sort((a, b) => {
      const result = collator.compare(String(getValue(a) ?? ''), String(getValue(b) ?? ''));
      return sort.dir === 'asc' ? result : -result;
    });
  }, [rows, sort, columns]);

  const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize));

  useEffect(() => {
    setPage(1);
  }, [rows.length, sort]);

  const visible = sorted.slice((page - 1) * pageSize, page * pageSize);

  const toggleSort = (key) => {
    setSort((prev) =>
      prev?.key === key ? { key, dir: prev.dir === 'asc' ? 'desc' : 'asc' } : { key, dir: 'asc' }
    );
  };

  if (rows.length === 0) return empty;

  const start = (page - 1) * pageSize + 1;
  const end = Math.min(page * pageSize, sorted.length);

  return (
    <>
      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              {columns.map((col) => {
                const sortable = col.sortable !== false && !col.isAction;
                const active = sort?.key === col.key;
                return (
                  <th
                    key={col.key}
                    className={`${sortable ? 'sortable' : ''} ${col.isAction ? 'actions' : ''}`}
                    onClick={sortable ? () => toggleSort(col.key) : undefined}
                    aria-sort={active ? (sort.dir === 'asc' ? 'ascending' : 'descending') : undefined}
                    style={col.width ? { width: col.width } : undefined}
                  >
                    {col.label}
                    {sortable && <span className="sort-arrow">{active ? (sort.dir === 'asc' ? '↑' : '↓') : ''}</span>}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {visible.map((row) => (
              <tr
                key={row.id}
                onClick={onRowClick ? () => onRowClick(row) : undefined}
                style={onRowClick ? { cursor: 'pointer' } : undefined}
              >
                {columns.map((col) => (
                  <td key={col.key} className={col.isAction ? 'actions' : ''} onClick={col.isAction || col.stopClick ? (e) => e.stopPropagation() : undefined}>
                    {col.render ? col.render(row) : row[col.key]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="pagination">
        <span>
          {start}–{end} de {sorted.length}
        </span>
        {totalPages > 1 && (
          <div className="pagination-controls">
            <button className="page-btn" onClick={() => setPage((p) => p - 1)} disabled={page === 1} aria-label="Página anterior">
              ‹
            </button>
            {pageNumbers(page, totalPages).map((p, i) =>
              p === '…' ? (
                <span key={`gap-${i}`} style={{ padding: '0 4px' }}>…</span>
              ) : (
                <button key={p} className={`page-btn ${p === page ? 'active' : ''}`} onClick={() => setPage(p)}>
                  {p}
                </button>
              )
            )}
            <button className="page-btn" onClick={() => setPage((p) => p + 1)} disabled={page === totalPages} aria-label="Próxima página">
              ›
            </button>
          </div>
        )}
      </div>
    </>
  );
}
