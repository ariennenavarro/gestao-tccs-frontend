import { useState } from 'react';
import { tccsApi } from '../api/client';
import { STATUS, statusInfo } from '../constants';
import { useToast } from '../context/ToastContext';

export function useStatusChange(onChanged) {
  const toast = useToast();
  const [pendingId, setPendingId] = useState(null);

  const change = async (tcc, newStatus, { undoable = true } = {}) => {
    if (tcc.status === newStatus) return;
    const previous = tcc.status;
    setPendingId(tcc.id);
    try {
      const updated = await tccsApi.alterarStatus(tcc.id, newStatus);
      onChanged(updated);
      toast.success(`Status alterado para "${statusInfo(newStatus).label}".`, {
        action: undoable
          ? {
              label: 'Desfazer',
              onClick: async () => {
                try {
                  onChanged(await tccsApi.alterarStatus(tcc.id, previous));
                  toast.info(`Status voltou para "${statusInfo(previous).label}".`);
                } catch (err) {
                  toast.error(err.message);
                }
              },
            }
          : undefined,
      });
    } catch (err) {
      toast.error(err.message);
    } finally {
      setPendingId(null);
    }
  };

  return { change, pendingId };
}

export default function StatusSelect({ tcc, onChange, disabled }) {
  const info = statusInfo(tcc.status);
  return (
    <select
      className={`status-select badge-${info.tone}`}
      value={tcc.status}
      disabled={disabled}
      aria-label={`Status de ${tcc.titulo}`}
      onChange={(e) => onChange(tcc, e.target.value)}
    >
      {STATUS.map((s) => (
        <option key={s.value} value={s.value}>
          {s.icon} {s.label}
        </option>
      ))}
    </select>
  );
}
