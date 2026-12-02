import { useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import Avatar from '../components/Avatar';
import Icon from '../components/Icon';
import StatusBar from '../components/StatusBar';
import TccMiniList from '../components/TccMiniList';
import { EmptyState, Loading } from '../components/ui';
import { useData } from '../context/DataContext';

const PAPEIS = [
  { campo: 'presidente', label: 'Presidente' },
  { campo: 'primeiro_membro', label: '1º membro' },
  { campo: 'segundo_membro', label: '2º membro' },
];

export default function ProfessorPage() {
  const { id } = useParams();
  const { maps, tccs, loading } = useData();
  const professor = maps.professores[id];
  const pid = Number(id);

  const dados = useMemo(() => {
    const orientacoes = tccs.filter((t) => t.orientador === pid);
    const coorientacoes = tccs.filter((t) => t.coorientador === pid);
    const bancas = tccs.filter((t) => PAPEIS.some((p) => t[p.campo] === pid));
    const aprovados = orientacoes.filter((t) => t.status === '2').length;
    const avaliados = orientacoes.filter((t) => t.status === '2' || t.status === '3').length;
    return { orientacoes, coorientacoes, bancas, aprovados, avaliados };
  }, [tccs, pid]);

  if (loading) return <Loading />;
  if (!professor) {
    return (
      <EmptyState icon="professor" title="Professor não encontrado">
        <Link to="/professores">Voltar para a lista</Link>
      </EmptyState>
    );
  }

  const depto = maps.departamentos[professor.departamento];
  const unidade = maps.unidades[depto?.unidade_academica];
  const papelNaBanca = (t) => PAPEIS.find((p) => t[p.campo] === pid)?.label;

  return (
    <>
      <Link to="/professores" className="back-link">
        <Icon name="back" size={16} /> Professores
      </Link>

      <header className="profile-header card">
        <Avatar nome={professor.nome} size={72} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <span className="badge badge-neutral">Professor</span>
          <h1>{professor.nome}</h1>
          <p>
            {depto ? `${depto.nome} (${depto.sigla})` : '—'}
            {unidade && ` · ${unidade.nome}`}
          </p>
        </div>
        <Link className="btn" to={`/tccs?orientador=${professor.id}`}>
          <Icon name="tcc" /> Ver orientações na lista
        </Link>
      </header>

      <div className="kpis">
        <div className="card kpi">
          <div className="kpi-label">Orientações</div>
          <div className="kpi-value">{dados.orientacoes.length}</div>
        </div>
        <div className="card kpi">
          <div className="kpi-label">Coorientações</div>
          <div className="kpi-value">{dados.coorientacoes.length}</div>
        </div>
        <div className="card kpi">
          <div className="kpi-label">Participações em bancas</div>
          <div className="kpi-value">{dados.bancas.length}</div>
        </div>
        <div className="card kpi">
          <div className="kpi-label">Aprovação dos orientandos</div>
          <div className="kpi-value">
            {dados.avaliados ? `${Math.round((dados.aprovados / dados.avaliados) * 100)}%` : '—'}
          </div>
          <div className="kpi-sub">
            {dados.aprovados} de {dados.avaliados} avaliados
          </div>
        </div>
      </div>

      <section className="card card-body" style={{ marginBottom: 20 }}>
        <div className="card-title">Orientações por status</div>
        <StatusBar tccs={dados.orientacoes} />
      </section>

      <div className="profile-grid">
        <section className="card">
          <div className="card-body" style={{ paddingBottom: 8 }}>
            <div className="card-title" style={{ margin: 0 }}>
              Orientações <span className="column-count">{dados.orientacoes.length}</span>
            </div>
          </div>
          <TccMiniList tccs={dados.orientacoes} empty="Nenhuma orientação registrada." />
        </section>

        <section className="card">
          <div className="card-body" style={{ paddingBottom: 8 }}>
            <div className="card-title" style={{ margin: 0 }}>
              Bancas <span className="column-count">{dados.bancas.length}</span>
            </div>
          </div>
          <TccMiniList
            tccs={dados.bancas}
            empty="Não participou de bancas."
            extra={(t) => <span className="badge badge-neutral">{papelNaBanca(t)}</span>}
          />
        </section>
      </div>
    </>
  );
}
