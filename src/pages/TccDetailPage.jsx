import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { tccsApi } from '../api/client';
import Avatar from '../components/Avatar';
import Icon from '../components/Icon';
import PdfViewer, { usePdfBlob } from '../components/PdfViewer';
import { useStatusChange } from '../components/StatusSelect';
import { ConfirmDialog, EmptyState, Loading, StatusBadge } from '../components/ui';
import { STATUS } from '../constants';
import { useData } from '../context/DataContext';
import { useToast } from '../context/ToastContext';

export default function TccDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const { maps, reload } = useData();
  const [tcc, setTcc] = useState(null);
  const [error, setError] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    setTcc(null);
    tccsApi
      .get(id)
      .then(setTcc)
      .catch((err) => setError(err.status === 404 ? 'TCC não encontrado.' : err.message));
  }, [id]);

  const pdf = usePdfBlob(tcc?.arquivo);
  const fileName = tcc?.arquivo ? decodeURIComponent(tcc.arquivo.split('/').pop()) : '';

  const { change, pendingId } = useStatusChange((updated) => {
    setTcc(updated);
    reload(['tccs']);
  });

  const remove = async () => {
    setDeleting(true);
    try {
      await tccsApi.remove(tcc.id);
      reload(['tccs']);
      toast.success('TCC excluído.');
      navigate('/tccs');
    } catch (err) {
      toast.error(err.message);
      setDeleting(false);
    }
  };

  if (error) {
    return (
      <EmptyState icon="tcc" title={error}>
        <Link to="/tccs">Voltar para a lista</Link>
      </EmptyState>
    );
  }
  if (!tcc) return <Loading text="Carregando TCC..." />;

  const aluno = maps.alunos[tcc.aluno];
  const curso = maps.cursos[aluno?.curso];
  const prof = (pid) => maps.professores[pid];
  const depto = (pid) => maps.departamentos[prof(pid)?.departamento];
  const professorLabel = (pid) =>
    prof(pid) ? (
      <Link to={`/professores/${pid}`} className="person-link">
        <Avatar nome={prof(pid).nome} size={24} /> {prof(pid).nome}
        <span className="cell-sub">· {depto(pid)?.sigla}</span>
      </Link>
    ) : (
      '—'
    );

  return (
    <>
      <Link to="/tccs" className="back-link">
        <Icon name="back" size={16} /> Todos os TCCs
      </Link>

      <header className="page-header">
        <div style={{ maxWidth: 820 }}>
          <div style={{ display: 'flex', gap: 8, marginBottom: 10, flexWrap: 'wrap' }}>
            <StatusBadge status={tcc.status} />
            <span className="badge badge-neutral">{tcc.tipo_display}</span>
            <span className="badge badge-neutral">{tcc.idioma_display}</span>
          </div>
          <h1>{tcc.titulo}</h1>
          <p>
            {aluno?.nome} · {curso?.nome} {tcc.semestre_letivo_defesa && `· Defesa em ${tcc.semestre_letivo_defesa}`}
          </p>
        </div>
        <div className="page-actions">
          <Link className="btn" to={`/tccs/${tcc.id}/editar`}>
            <Icon name="edit" /> Editar
          </Link>
          <button className="btn" onClick={() => setConfirmDelete(true)}>
            <Icon name="trash" /> Excluir
          </button>
        </div>
      </header>

      <div className="detail-grid">
        <div style={{ display: 'grid', gap: 20 }}>
          <section className="card card-body">
            <div className="card-title">Resumo</div>
            <p style={{ margin: 0, whiteSpace: 'pre-line' }}>{tcc.resumo}</p>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 16 }}>
              {tcc.palavras_chave
                .split(',')
                .map((p) => p.trim())
                .filter(Boolean)
                .map((p) => (
                  <span key={p} className="tag">{p}</span>
                ))}
            </div>
          </section>

          <section className="card">
            <div className="card-body" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
              <div className="card-title" style={{ margin: 0 }}>Documento</div>
              {tcc.arquivo && (
                <div style={{ display: 'flex', gap: 8 }}>
                  <a className="btn btn-sm" href={tcc.arquivo} target="_blank" rel="noreferrer">
                    <Icon name="eye" size={16} /> Abrir em nova aba
                  </a>
                  <a className="btn btn-sm" href={pdf.blobUrl || tcc.arquivo} download={fileName}>
                    <Icon name="download" size={16} /> Baixar
                  </a>
                </div>
              )}
            </div>
            {tcc.arquivo ? (
              <PdfViewer {...pdf} title={`PDF de ${tcc.titulo}`} />
            ) : (
              <EmptyState icon="pdf" title="Nenhum PDF enviado">
                <Link to={`/tccs/${tcc.id}/editar`}>Enviar o arquivo do trabalho</Link>
              </EmptyState>
            )}
          </section>
        </div>

        <aside style={{ display: 'grid', gap: 20 }}>
          <section className="card card-body">
            <div className="card-title">Alterar status</div>
            <div className="status-stepper">
              {STATUS.map((s) => (
                <button
                  key={s.value}
                  className={`status-step badge-${s.tone} ${tcc.status === s.value ? 'current' : ''}`}
                  style={{ background: tcc.status === s.value ? undefined : 'var(--surface)' }}
                  disabled={pendingId === tcc.id}
                  aria-pressed={tcc.status === s.value}
                  onClick={() => change(tcc, s.value)}
                >
                  <span aria-hidden="true">{s.icon}</span> {s.label}
                </button>
              ))}
            </div>
          </section>

          <section className="card card-body">
            <dl className="dl">
              <div>
                <dt>Aluno</dt>
                <dd>
                  {aluno ? (
                    <Link to={`/alunos/${aluno.id}`} className="person-link">
                      <Avatar nome={aluno.nome} size={24} /> {aluno.nome}
                    </Link>
                  ) : (
                    '—'
                  )}{' '}
                  <span className="cell-sub mono">{aluno?.matricula}</span>
                </dd>
              </div>
              <div>
                <dt>Curso</dt>
                <dd>{curso ? `${curso.nome} (${curso.codigo})` : '—'}</dd>
              </div>
              <div>
                <dt>Orientador</dt>
                <dd>{professorLabel(tcc.orientador)}</dd>
              </div>
              <div>
                <dt>Coorientador</dt>
                <dd>{tcc.coorientador ? professorLabel(tcc.coorientador) : '—'}</dd>
              </div>
            </dl>
          </section>

          <section className="card card-body">
            <div className="card-title">Banca examinadora</div>
            <dl className="dl">
              <div>
                <dt>Presidente</dt>
                <dd>{professorLabel(tcc.presidente)}</dd>
              </div>
              <div>
                <dt>1º membro</dt>
                <dd>{professorLabel(tcc.primeiro_membro)}</dd>
              </div>
              <div>
                <dt>2º membro</dt>
                <dd>{professorLabel(tcc.segundo_membro)}</dd>
              </div>
            </dl>
          </section>
        </aside>
      </div>

      {confirmDelete && (
        <ConfirmDialog
          title="Excluir TCC?"
          message={<>O trabalho <strong>{tcc.titulo}</strong> será removido. Essa ação não pode ser desfeita.</>}
          loading={deleting}
          onConfirm={remove}
          onCancel={() => setConfirmDelete(false)}
        />
      )}
    </>
  );
}
