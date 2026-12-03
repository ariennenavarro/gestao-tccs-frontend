import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { tccsApi } from '../api/client';
import Icon from '../components/Icon';
import TccMiniList from '../components/TccMiniList';
import { Loading, PageHeader } from '../components/ui';
import { STATUS } from '../constants';
import { useData } from '../context/DataContext';

const AXIS = { fontSize: 12, fill: 'var(--text-3)' };

const toRows = (obj = {}) => Object.entries(obj).map(([name, total]) => ({ name, total }));

function ChartTooltip({ active, payload, label, total }) {
  if (!active || !payload?.length) return null;
  const item = payload[0];
  const name = label ?? item.name;
  return (
    <div className="chart-tooltip">
      <strong>{name}</strong>
      {item.value} TCC(s){total ? ` · ${((item.value / total) * 100).toFixed(0)}%` : ''}
    </div>
  );
}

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
  const navigate = useNavigate();
  const { tccs } = useData();
  const [stats, setStats] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    tccsApi.estatisticas().then(setStats).catch((err) => setError(err.message));
  }, [tccs]);

  const statusRows = useMemo(
    () =>
      STATUS.map((s) => ({
        name: s.label,
        value: stats?.por_status?.[s.label] || 0,
        status: s.value,
        color: `var(--st-${s.tone})`,
      })),
    [stats]
  );

  const semestreRows = useMemo(
    () => toRows(stats?.por_semestre).sort((a, b) => a.name.localeCompare(b.name)),
    [stats]
  );

  const recentes = useMemo(() => [...tccs].sort((a, b) => b.id - a.id).slice(0, 6), [tccs]);

  const tipoRows = useMemo(() => toRows(stats?.por_tipo).sort((a, b) => b.total - a.total), [stats]);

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

      <div className="charts">
        <section className="card card-body">
          <div className="card-title">TCCs por status</div>
          <div className="chart-box" style={{ height: 220 }}>
            <ResponsiveContainer>
              <PieChart>
                <Pie
                  data={statusRows}
                  dataKey="value"
                  nameKey="name"
                  innerRadius="58%"
                  outerRadius="88%"
                  paddingAngle={2}
                  stroke="var(--surface)"
                  strokeWidth={2}
                  onClick={(d) => navigate(`/tccs?status=${d.status ?? d.payload?.status}`)}
                  style={{ cursor: 'pointer' }}
                >
                  {statusRows.map((r) => (
                    <Cell key={r.name} fill={r.color} />
                  ))}
                </Pie>
                <Tooltip content={<ChartTooltip total={total} />} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="legend">
            {statusRows.map((r) => (
              <span key={r.name}>
                <span className="legend-dot" style={{ background: r.color }} />
                {r.name} <strong style={{ color: 'var(--text)' }}>{r.value}</strong>
              </span>
            ))}
          </div>
        </section>

        <section className="card card-body">
          <div className="card-title">TCCs por tipo</div>
          <div className="chart-box">
            <ResponsiveContainer>
              <BarChart data={tipoRows} layout="vertical" margin={{ left: 10, right: 30 }}>
                <CartesianGrid horizontal={false} stroke="var(--border)" />
                <XAxis type="number" tick={AXIS} axisLine={false} tickLine={false} allowDecimals={false} />
                <YAxis type="category" dataKey="name" tick={AXIS} axisLine={false} tickLine={false} width={140} />
                <Tooltip content={<ChartTooltip total={total} />} cursor={{ fill: 'var(--surface-2)' }} />
                <Bar dataKey="total" fill="var(--series-1)" radius={[0, 4, 4, 0]} barSize={22} label={{ position: 'right', fill: 'var(--text-2)', fontSize: 12 }} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="card card-body wide">
          <div className="card-title">Defesas por semestre letivo</div>
          <div className="chart-box">
            <ResponsiveContainer>
              <BarChart data={semestreRows} margin={{ top: 16, right: 8 }}>
                <CartesianGrid vertical={false} stroke="var(--border)" />
                <XAxis dataKey="name" tick={AXIS} axisLine={false} tickLine={false} />
                <YAxis tick={AXIS} axisLine={false} tickLine={false} allowDecimals={false} width={30} />
                <Tooltip content={<ChartTooltip />} cursor={{ fill: 'var(--surface-2)' }} />
                <Bar dataKey="total" fill="var(--series-1)" radius={[4, 4, 0, 0]} maxBarSize={44} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="card wide">
          <div className="card-body" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: 8 }}>
            <div className="card-title" style={{ margin: 0 }}>Cadastrados recentemente</div>
            <Link to="/tccs" className="cell-sub">Ver todos</Link>
          </div>
          <TccMiniList tccs={recentes} />
        </section>

      </div>
    </>
  );
}
