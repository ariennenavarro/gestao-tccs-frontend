# Gestão de TCCs - Front-end

Front-end em React do trabalho prático 2 de Programação Web (GAC116 - UFLA). O sistema consome a API de gestão de TCCs feita em Django REST Framework pelo professor.

Grupo: Arienne Alves Navarro e Thales Rodrigues Resende

Backend usado: https://github.com/ariennenavarro/gestao-tccs-backend

## O que tem no sistema

- Listagem e busca de TCCs, alunos, professores, cursos, departamentos e unidades acadêmicas
- Cadastro e edição de TCC com upload do PDF
- Alteração de status pela lista, pela página do TCC ou arrastando no quadro (Kanban)
- Filtros na lista de TCCs (status, tipo, semestre, curso e orientador)
- Dashboard com gráficos usando o endpoint de estatísticas
- Página de perfil dos alunos e professores
- Cadastro, edição e exclusão das outras entidades
- Tema escuro e versão para celular

## Tecnologias

React + Vite, React Router e Recharts para os gráficos. O CSS foi feito sem framework.

## Como rodar

Precisa ter Node 20+ e Python 3.12+.

Backend (na pasta do backend):

```bash
python -m venv venv
source venv/bin/activate   # no Windows: venv\Scripts\activate
pip install -r requirements.txt
python manage.py migrate
python load.py
python manage.py runserver
```

Front-end (nesta pasta, com o backend rodando):

```bash
npm install
npm run dev
```

Depois é só abrir o endereço que aparecer no terminal (geralmente http://localhost:5173).

Se a API estiver em outro endereço, copie o `.env.example` para `.env` e troque o `VITE_API_URL`.

## Estrutura das pastas

```
src/
├── api/         chamadas para a API
├── components/  componentes reutilizáveis
├── context/     dados compartilhados e notificações
├── hooks/
├── pages/       telas
├── styles/      CSS separado por parte do sistema
└── utils/
```

Projeto feito para a disciplina, não é um sistema oficial da UFLA.