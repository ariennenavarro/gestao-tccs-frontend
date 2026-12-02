import { useEffect, useState } from 'react';
import { tccsApi } from './api/client';

export default function App() {
  const [total, setTotal] = useState(null);
  const [erro, setErro] = useState(null);

  useEffect(() => {
    tccsApi.list().then((lista) => setTotal(lista.length)).catch((err) => setErro(err.message));
  }, []);

  return (
    <main style={{ fontFamily: 'Inter, sans-serif', padding: 32 }}>
      <h1>Gestão de TCCs</h1>
      {erro && <p style={{ color: 'crimson' }}>{erro}</p>}
      {total !== null && <p>Conectado à API: {total} TCCs cadastrados.</p>}
    </main>
  );
}
