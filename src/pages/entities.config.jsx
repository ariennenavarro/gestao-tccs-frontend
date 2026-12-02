import { Link } from 'react-router-dom';
import Avatar from '../components/Avatar';
import { alunosApi, cursosApi, departamentosApi, professoresApi, unidadesApi } from '../api/client';

export const entities = {
  alunos: {
    title: 'Alunos',
    singular: 'aluno',
    description: 'Estudantes vinculados aos cursos de graduação.',
    api: alunosApi,
    dataKey: 'alunos',
    serverSearch: true,
    searchPlaceholder: 'Buscar por nome ou matrícula...',
    deleteWarning: 'Os TCCs deste aluno também serão excluídos.',
    columns: ({ maps, tccCount }) => [
      {
        key: 'nome',
        label: 'Nome',
        render: (a) => (
          <Link to={`/alunos/${a.id}`} className="person-link cell-title">
            <Avatar nome={a.nome} /> {a.nome}
          </Link>
        ),
      },
      { key: 'matricula', label: 'Matrícula', render: (a) => <span className="mono">{a.matricula}</span> },
      {
        key: 'curso',
        label: 'Curso',
        sortValue: (a) => maps.cursos[a.curso]?.nome,
        render: (a) => maps.cursos[a.curso]?.nome || '—',
      },
      {
        key: 'tccs',
        label: 'TCCs',
        sortValue: (a) => String(tccCount.aluno[a.id] || 0).padStart(4, '0'),
        render: (a) =>
          tccCount.aluno[a.id] ? <Link to={`/tccs?aluno=${a.id}`}>{tccCount.aluno[a.id]} TCC(s)</Link> : '—',
      },
    ],
    fields: ({ cursos }) => [
      { name: 'nome', label: 'Nome completo', required: true },
      { name: 'matricula', label: 'Matrícula', required: true },
      {
        name: 'curso',
        label: 'Curso',
        type: 'select',
        required: true,
        options: cursos.map((c) => ({ value: c.id, label: `${c.nome} (${c.sigla})` })),
      },
    ],
  },

  professores: {
    title: 'Professores',
    singular: 'professor',
    description: 'Docentes que orientam e compõem bancas.',
    api: professoresApi,
    dataKey: 'professores',
    serverSearch: true,
    searchPlaceholder: 'Buscar por nome...',
    deleteWarning: 'Os TCCs em que este professor é orientador ou membro da banca também serão excluídos.',
    columns: ({ maps, tccCount }) => [
      {
        key: 'nome',
        label: 'Nome',
        render: (p) => (
          <Link to={`/professores/${p.id}`} className="person-link cell-title">
            <Avatar nome={p.nome} /> {p.nome}
          </Link>
        ),
      },
      {
        key: 'departamento',
        label: 'Departamento',
        sortValue: (p) => maps.departamentos[p.departamento]?.nome,
        render: (p) => {
          const d = maps.departamentos[p.departamento];
          return d ? `${d.nome} (${d.sigla})` : '—';
        },
      },
      {
        key: 'orientacoes',
        label: 'Orientações',
        sortValue: (p) => String(tccCount.orientador[p.id] || 0).padStart(4, '0'),
        render: (p) =>
          tccCount.orientador[p.id] ? (
            <Link to={`/tccs?orientador=${p.id}`}>{tccCount.orientador[p.id]} TCC(s)</Link>
          ) : (
            '—'
          ),
      },
    ],
    fields: ({ departamentos }) => [
      { name: 'nome', label: 'Nome completo', required: true },
      {
        name: 'departamento',
        label: 'Departamento',
        type: 'select',
        required: true,
        options: departamentos.map((d) => ({ value: d.id, label: `${d.nome} (${d.sigla})` })),
      },
    ],
  },

  cursos: {
    title: 'Cursos',
    singular: 'curso',
    description: 'Cursos de graduação cadastrados.',
    api: cursosApi,
    dataKey: 'cursos',
    searchPlaceholder: 'Buscar por nome, sigla ou código...',
    searchFields: ['nome', 'sigla', 'codigo'],
    deleteWarning: 'Todos os alunos deste curso e seus TCCs também serão excluídos.',
    columns: ({ alunos }) => [
      { key: 'nome', label: 'Nome', render: (c) => <span className="cell-title">{c.nome}</span> },
      { key: 'sigla', label: 'Sigla', render: (c) => <span className="badge badge-neutral">{c.sigla}</span> },
      { key: 'codigo', label: 'Código', render: (c) => <span className="mono">{c.codigo}</span> },
      {
        key: 'alunos',
        label: 'Alunos',
        sortValue: (c) => String(alunos.filter((a) => a.curso === c.id).length).padStart(4, '0'),
        render: (c) => alunos.filter((a) => a.curso === c.id).length,
      },
    ],
    fields: () => [
      { name: 'nome', label: 'Nome', required: true },
      { name: 'sigla', label: 'Sigla', required: true, maxLength: 10 },
      { name: 'codigo', label: 'Código', required: true },
    ],
  },

  departamentos: {
    title: 'Departamentos',
    singular: 'departamento',
    description: 'Departamentos e suas unidades acadêmicas.',
    api: departamentosApi,
    dataKey: 'departamentos',
    searchPlaceholder: 'Buscar por nome ou sigla...',
    searchFields: ['nome', 'sigla'],
    deleteWarning: 'Todos os professores deste departamento e os TCCs ligados a eles também serão excluídos.',
    columns: ({ maps, professores }) => [
      { key: 'nome', label: 'Nome', render: (d) => <span className="cell-title">{d.nome}</span> },
      { key: 'sigla', label: 'Sigla', render: (d) => <span className="badge badge-neutral">{d.sigla}</span> },
      {
        key: 'unidade_academica',
        label: 'Unidade acadêmica',
        sortValue: (d) => maps.unidades[d.unidade_academica]?.sigla,
        render: (d) => maps.unidades[d.unidade_academica]?.sigla || '—',
      },
      {
        key: 'professores',
        label: 'Professores',
        sortValue: (d) => String(professores.filter((p) => p.departamento === d.id).length).padStart(4, '0'),
        render: (d) => professores.filter((p) => p.departamento === d.id).length,
      },
    ],
    fields: ({ unidades }) => [
      { name: 'nome', label: 'Nome', required: true },
      { name: 'sigla', label: 'Sigla', required: true, maxLength: 10 },
      {
        name: 'unidade_academica',
        label: 'Unidade acadêmica',
        type: 'select',
        required: true,
        options: unidades.map((u) => ({ value: u.id, label: `${u.nome} (${u.sigla})` })),
      },
    ],
  },

  unidades: {
    title: 'Unidades acadêmicas',
    singular: 'unidade acadêmica',
    description: 'Escolas, faculdades e institutos da universidade.',
    api: unidadesApi,
    dataKey: 'unidades',
    searchPlaceholder: 'Buscar por nome ou sigla...',
    searchFields: ['nome', 'sigla'],
    deleteWarning: 'Todos os departamentos desta unidade, seus professores e TCCs também serão excluídos.',
    columns: ({ departamentos }) => [
      { key: 'nome', label: 'Nome', render: (u) => <span className="cell-title">{u.nome}</span> },
      { key: 'sigla', label: 'Sigla', render: (u) => <span className="badge badge-neutral">{u.sigla}</span> },
      {
        key: 'departamentos',
        label: 'Departamentos',
        sortValue: (u) => String(departamentos.filter((d) => d.unidade_academica === u.id).length).padStart(4, '0'),
        render: (u) => departamentos.filter((d) => d.unidade_academica === u.id).length,
      },
    ],
    fields: () => [
      { name: 'nome', label: 'Nome', required: true },
      { name: 'sigla', label: 'Sigla', required: true, maxLength: 10 },
    ],
  },
};
