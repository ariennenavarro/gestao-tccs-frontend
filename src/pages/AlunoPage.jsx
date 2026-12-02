import { Link, useParams } from 'react-router-dom';
import Avatar from '../components/Avatar';
import Icon from '../components/Icon';
import { EmptyState, Loading, StatusBadge } from '../components/ui';
import { useData } from '../context/DataContext';

function Pessoa({ id }) {
  const { maps } = useData();
  const prof = maps.professores[id];
  if (!prof) return '—';
  return (
    <Link to={`/professores/${id}`} className="person-link">
      <Avatar nome={prof.nome} size={22} /> {prof.nome}
    </Link>
  );
}

export default function AlunoPage() {
  const { id } = useParams();
  const { maps, tccs, loading } = useData();
  const aluno = maps.alunos[id];

  if (loading) return <Loading />;
  if (!aluno) {
    return (
      <EmptyState icon="aluno" title="Aluno não encontrado">
        <Link to="/alunos">Voltar para a lista</Link>
      </EmptyState>
    );
  }

  const curso = maps.cursos[aluno.curso];
  const trabalhos = tccs.filter((t) => t.aluno === aluno.id);

  return (
    <>
      <Link to="/alunos" className="back-link">
        <Icon name="back" size={16} /> Alunos
      </Link>

      <header className="profile-header card">
        <Avatar nome={aluno.nome} size={72} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <span className="badge badge-neutral">Aluno</span>
          <h1>{aluno.nome}</h1>
          <p>
            Matrícula <span className="mono">{aluno.matricula}</span>
            {curso && ` · ${curso.nome} (${curso.sigla} · ${curso.codigo})`}
          </p>
        </div>
        <Link className="btn btn-primary" to={`/tccs/novo?aluno=${aluno.id}`}>
          <Icon name="plus" /> Cadastrar TCC
        </Link>
      </header>

      <h2 className="section-title">
        Trabalhos <span className="column-count">{trabalhos.length}</span>
      </h2>

      {trabalhos.length === 0 && (
        <div className="card">
          <EmptyState icon="tcc" title="Nenhum TCC cadastrado para este aluno" />
        </div>
      )}

      <div style={{ display: 'grid', gap: 16 }}>
        {trabalhos.map((t) => (
          <article key={t.id} className="card card-body">
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 8 }}>
              <StatusBadge status={t.status} />
              <span className="badge badge-neutral">{t.tipo_display}</span>
              {t.semestre_letivo_defesa && <span className="badge badge-neutral">Defesa {t.semestre_letivo_defesa}</span>}
            </div>
            <Link to={`/tccs/${t.id}`}>
              <h3 style={{ fontSize: 18, color: 'var(--text)' }}>{t.titulo}</h3>
            </Link>
            <p className="clamp" style={{ color: 'var(--text-2)' }}>{t.resumo}</p>

            <dl className="dl dl-row">
              <div>
                <dt>Orientador</dt>
                <dd><Pessoa id={t.orientador} /></dd>
              </div>
              {t.coorientador && (
                <div>
                  <dt>Coorientador</dt>
                  <dd><Pessoa id={t.coorientador} /></dd>
                </div>
              )}
              <div>
                <dt>Banca</dt>
                <dd style={{ display: 'grid', gap: 4 }}>
                  <Pessoa id={t.presidente} />
                  <Pessoa id={t.primeiro_membro} />
                  <Pessoa id={t.segundo_membro} />
                </dd>
              </div>
              <div>
                <dt>Documento</dt>
                <dd>
                  {t.arquivo ? (
                    <a href={t.arquivo} target="_blank" rel="noreferrer" className="person-link">
                      <Icon name="pdf" /> Abrir PDF
                    </a>
                  ) : (
                    <span className="cell-sub">Não enviado</span>
                  )}
                </dd>
              </div>
            </dl>
          </article>
        ))}
      </div>
    </>
  );
}
