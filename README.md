# Gestão de TCCs — Front-end

Front-end em **React** do Sistema de Gestão de Trabalhos de Conclusão de Curso, desenvolvido para o Trabalho Prático de GAC116 – Programação Web (UFLA). Consome a API REST em Django REST Framework disponibilizada pelo professor.

**Grupo:** Arienne Alves Navarro e Thales Rodrigues Resende

> Projeto acadêmico de disciplina, não é um sistema oficial da UFLA. O logo e as cores pertencem à Universidade Federal de Lavras.

## Funcionalidades

- **Dashboard** com indicadores, gráficos por status, tipo e semestre, taxa de aprovação por semestre, ranking por orientador/curso/departamento/unidade e TCCs cadastrados recentemente
- **Listagem e busca** de TCCs, alunos, professores, cursos, departamentos e unidades acadêmicas (busca na API quando o endpoint oferece `?search=`), com ordenação e paginação
- **Filtros** de TCCs por status, tipo, semestre, curso e orientador, refletidos na URL
- **Cadastro e edição de TCCs** com validação (resumo mínimo, palavras-chave, banca sem professores repetidos) e busca de aluno/professor por nome ou matrícula
- **Upload de PDF** com arrastar e soltar, validação de tipo e tamanho e barra de progresso
- **Alteração de status** pela lista, pela página do TCC ou arrastando cards no quadro Kanban, com opção de desfazer
- **Página do TCC** com visualizador do PDF, banca e orientação
- **Perfis** de aluno e professor com seus trabalhos, bancas e estatísticas
- Cadastro, edição e exclusão das demais entidades
- Tema claro/escuro e layout responsivo

## Tecnologias

- React 19 + Vite
- React Router
- Recharts (gráficos)
- CSS puro com variáveis (sem framework de UI)

## Como executar

### 1. Backend

No repositório do backend:

```bash
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt
python manage.py migrate
python load.py
python manage.py runserver
```

A API fica em `http://127.0.0.1:8000/api/`.

### 2. Front-end

```bash
npm install
cp .env.example .env            # opcional: só se a API estiver em outro endereço
npm run dev
```

Acesse o endereço exibido no terminal (normalmente `http://localhost:5173`).

## Estrutura

```
src/
├── api/client.js          # chamadas à API (fetch e upload com progresso)
├── components/            # componentes reutilizáveis (tabela, modal, combobox, upload...)
├── context/               # dados compartilhados e notificações
├── hooks/                 # useDebounce, useTheme
├── pages/                 # telas da aplicação
├── styles/                # CSS separado por área
├── utils/
└── constants.js           # status, tipos, idiomas e semestres
```
