import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { alunosApi, cursosApi, departamentosApi, professoresApi, tccsApi, unidadesApi } from '../api/client';

// A API devolve só os IDs nas relações; os mapas abaixo resolvem os nomes
const DataContext = createContext(null);

const loaders = {
  unidades: unidadesApi,
  departamentos: departamentosApi,
  cursos: cursosApi,
  alunos: alunosApi,
  professores: professoresApi,
  tccs: tccsApi,
};

export function DataProvider({ children }) {
  const [data, setData] = useState({
    unidades: [],
    departamentos: [],
    cursos: [],
    alunos: [],
    professores: [],
    tccs: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const reload = useCallback(async (keys = Object.keys(loaders)) => {
    try {
      const results = await Promise.all(keys.map((k) => loaders[k].list()));
      setData((prev) => {
        const next = { ...prev };
        keys.forEach((k, i) => (next[k] = results[i]));
        return next;
      });
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  const maps = useMemo(() => {
    const toMap = (list) => Object.fromEntries(list.map((item) => [item.id, item]));
    return {
      unidades: toMap(data.unidades),
      departamentos: toMap(data.departamentos),
      cursos: toMap(data.cursos),
      alunos: toMap(data.alunos),
      professores: toMap(data.professores),
    };
  }, [data]);

  const value = useMemo(() => ({ ...data, maps, loading, error, reload }), [data, maps, loading, error, reload]);

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export function useData() {
  return useContext(DataContext);
}
