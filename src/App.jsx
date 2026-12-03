import { BrowserRouter, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import { EmptyState } from './components/ui';
import { DataProvider } from './context/DataContext';
import { ToastProvider } from './context/ToastContext';
import AlunoPage from './pages/AlunoPage';
import BoardPage from './pages/BoardPage';
import DashboardPage from './pages/DashboardPage';
import EntityPage from './pages/EntityPage';
import ProfessorPage from './pages/ProfessorPage';
import TccDetailPage from './pages/TccDetailPage';
import TccFormPage from './pages/TccFormPage';
import TccListPage from './pages/TccListPage';

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <DataProvider>
          <Routes>
            <Route element={<Layout />}>
              <Route index element={<DashboardPage />} />
              <Route path="tccs" element={<TccListPage />} />
              <Route path="tccs/novo" element={<TccFormPage />} />
              <Route path="tccs/:id" element={<TccDetailPage />} />
              <Route path="tccs/:id/editar" element={<TccFormPage key="editar" />} />
              <Route path="quadro" element={<BoardPage />} />
              <Route path="alunos" element={<EntityPage key="alunos" entity="alunos" />} />
              <Route path="alunos/:id" element={<AlunoPage />} />
              <Route path="professores" element={<EntityPage key="professores" entity="professores" />} />
              <Route path="professores/:id" element={<ProfessorPage />} />
              <Route path="cursos" element={<EntityPage key="cursos" entity="cursos" />} />
              <Route path="departamentos" element={<EntityPage key="departamentos" entity="departamentos" />} />
              <Route path="unidades" element={<EntityPage key="unidades" entity="unidades" />} />
              <Route path="*" element={<EmptyState title="Página não encontrada" />} />
            </Route>
          </Routes>
        </DataProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}
