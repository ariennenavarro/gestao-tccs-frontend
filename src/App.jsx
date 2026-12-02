import { BrowserRouter, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import { DataProvider } from './context/DataContext';
import { ToastProvider } from './context/ToastContext';
import Placeholder from './pages/Placeholder';

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <DataProvider>
          <Routes>
            <Route element={<Layout />}>
              <Route index element={<Placeholder title="Dashboard" />} />
              <Route path="tccs" element={<Placeholder title="TCCs" />} />
              <Route path="quadro" element={<Placeholder title="Quadro de status" />} />
              <Route path="alunos" element={<Placeholder title="Alunos" />} />
              <Route path="professores" element={<Placeholder title="Professores" />} />
              <Route path="cursos" element={<Placeholder title="Cursos" />} />
              <Route path="departamentos" element={<Placeholder title="Departamentos" />} />
              <Route path="unidades" element={<Placeholder title="Unidades acadêmicas" />} />
            </Route>
          </Routes>
        </DataProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}
