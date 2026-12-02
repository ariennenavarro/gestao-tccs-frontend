import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { tccsApi } from '../api/client';
import Icon from '../components/Icon';
import TccMiniList from '../components/TccMiniList';
import { Loading, PageHeader } from '../components/ui';
import { useData } from '../context/DataContext';

function Kpi({ icon, tone, label, value, sub, to }) {
  const content = (
    <>
      <span className={`kpi-icon kpi-icon-${tone}`}>
        <Icon name={icon} size={20} />
      </span>
      <div>
        <div className="kpi-label">{label}</div>
        <div className="kpi-value">{value}</div>
        {sub && <div className="kpi-sub">{sub}</div>}
      </div>
    </>
  );
  return to ? (
    <Link to={to} className="card kpi kpi-with-icon kpi-link">
      {content}
    </Link>
  ) : (
    <div className="card kpi kpi-with-icon">{content}</div>
  );
}

export default function DashboardPage() {
  const { tccs } = useData();
  const [stats, setStats] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    tccsApi.estatisticas().then(setStats).catch((err) => setError(err.message));
  }, [tccs]);

  const recentes = useMemo(() => [...tccs].sort((a, b) => b.id - a.id).slice(0, 6), [tccs]);

  if (error) return <div className="alert">{error}</div>;
  if (!stats) return <Loading text="Carregando estatísticas..." />;

  const total = stats.total_geral;
  const aprovados = stats.por_status?.Aprovado || 0;
  const reprovados = stats.por_status?.Reprovado || 0;
  const avaliados = aprovados + reprovados;
  const enviados = stats.por_status?.Enviado || 0;
  const enviadosSemPdf = tccs.filter((t) => t.status === '1' && !t.arquivo).length;
  const comPdf = tccs.filter((t) => t.arquivo).length;

  return (
    <>
      <PageHeader title="Dashboard" description="Visão geral dos trabalhos de conclusão de curso cadastrados.">
        <Link className="btn btn-primary" to="/tccs/novo">
          <Icon name="plus" /> Cadastrar TCC
        </Link>
      </PageHeader>

      <div className="kpis">
        <Kpi
          icon="tcc"
          tone="green"
          label="Total de TCCs"
          value={total}
          sub={`${Object.keys(stats.por_curso || {}).length} cursos · ${Object.keys(stats.por_orientador || {}).length} orientadores`}
          to="/tccs"
        />
        <Kpi
          icon="check"
          tone="blue"
          label="Taxa de aprovação"
          value={avaliados ? `${Math.round((aprovados / avaliados) * 100)}%` : '—'}
          sub={`${aprovados} aprovados de ${avaliados} avaliados`}
          to="/tccs?status=2"
        />
        <Kpi
          icon="clock"
          tone="amber"
          label="Aguardando avaliação"
          value={enviados}
          sub={enviadosSemPdf ? `${enviadosSemPdf} ainda sem PDF` : 'Todos com PDF'}
          to="/quadro"
        />
        <Kpi
          icon="pdf"
          tone="red"
          label="Com PDF enviado"
          value={comPdf}
          sub={`${total ? Math.round((comPdf / total) * 100) : 0}% do total`}
        />
      </div>

      <section className="card">
        <div className="card-body" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: 8 }}>
          <div className="card-title" style={{ margin: 0 }}>Cadastrados recentemente</div>
          <Link to="/tccs" className="cell-sub">Ver todos</Link>
        </div>
        <TccMiniList tccs={recentes} />
      </section>
    </>
  );
}
