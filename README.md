# Gestão de TCCs - Front-end

Trabalho prático da disciplina GAC116 - Programação Web (UFLA).

## Integrantes
- Arienne Alves Navarro
- Thales Rodrigues Resende

## Descrição
Front-end de um sistema de gestão de Trabalhos de Conclusão de Curso. A aplicação consome a API REST feita em Django REST Framework disponibilizada pelo professor, permitindo consultar e gerenciar TCCs, alunos, professores, cursos, departamentos e unidades acadêmicas.

![Dashboard do sistema](docs/dashboard.png)

O sistema conta com:
- listagem e busca de todas as entidades, com ordenação e paginação
- cadastro e edição de TCCs com upload do arquivo em PDF
- alteração de status pela lista, pela página do TCC ou arrastando no quadro (Kanban)
- filtros de TCCs por status, tipo, semestre, curso e orientador
- dashboard com gráficos a partir do endpoint de estatísticas
- página de perfil dos alunos e professores
- cadastro, edição e exclusão das demais entidades
- tema escuro e versão para celular

Backend utilizado: https://github.com/ariennenavarro/gestao-tccs-backend

## Tecnologias
- React 19
- Vite
- React Router
- Recharts (gráficos)
- CSS próprio, sem framework

## Instalação
É necessário ter o Node.js 20 ou superior e o Python 3.12 ou superior.

### Backend
Clone o repositório do backend e entre na pasta:
```
git clone https://github.com/ariennenavarro/gestao-tccs-backend.git
cd gestao-tccs-backend
```

Crie e ative o ambiente virtual:
```
python -m venv venv
source venv/bin/activate      # Linux/Mac
venv\Scripts\activate         # Windows
```

Instale as dependências e crie o banco com os dados iniciais:
```
pip install -r requirements.txt
python manage.py migrate
python load.py
```

### Front-end
Clone o repositório do front-end e entre na pasta:
```
git clone https://github.com/ariennenavarro/gestao-tccs-frontend.git
cd gestao-tccs-frontend
```

Instale as dependências:
```
npm install
```

Se a API estiver em outro endereço, copie o arquivo `.env.example` para `.env` e altere o `VITE_API_URL`.

## Execução
Inicie o backend (na pasta do backend):
```
python manage.py runserver
```

Em outro terminal, inicie o front-end (na pasta do front-end):
```
npm run dev
```

A API fica em http://127.0.0.1:8000/api e o sistema em http://localhost:5173

Projeto feito para a disciplina, não é um sistema oficial da UFLA.