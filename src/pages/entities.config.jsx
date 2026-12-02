import { Link } from 'react-router-dom';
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
    columns: ({ maps, tccCount }) => [
      { key: 'nome', label: 'Nome', render: (a) => <span className="cell-title">{a.nome}</span> },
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
  },

  professores: {
    title: 'Professores',
    singular: 'professor',
    description: 'Docentes que orientam e compõem bancas.',
    api: professoresApi,
    dataKey: 'professores',
    serverSearch: true,
    searchPlaceholder: 'Buscar por nome...',
    columns: ({ maps, tccCount }) => [
      { key: 'nome', label: 'Nome', render: (p) => <span className="cell-title">{p.nome}</span> },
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
  },

  cursos: {
    title: 'Cursos',
    singular: 'curso',
    description: 'Cursos de graduação cadastrados.',
    api: cursosApi,
    dataKey: 'cursos',
    searchPlaceholder: 'Buscar por nome, sigla ou código...',
    searchFields: ['nome', 'sigla', 'codigo'],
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
  },

  departamentos: {
    title: 'Departamentos',
    singular: 'departamento',
    description: 'Departamentos e suas unidades acadêmicas.',
    api: departamentosApi,
    dataKey: 'departamentos',
    searchPlaceholder: 'Buscar por nome ou sigla...',
    searchFields: ['nome', 'sigla'],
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
  },

  unidades: {
    title: 'Unidades acadêmicas',
    singular: 'unidade acadêmica',
    description: 'Escolas, faculdades e institutos da universidade.',
    api: unidadesApi,
    dataKey: 'unidades',
    searchPlaceholder: 'Buscar por nome ou sigla...',
    searchFields: ['nome', 'sigla'],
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
  },
};
