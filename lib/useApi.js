"use client";

import { useCallback, useEffect, useState } from "react";
import { api } from "@/lib/api";

/**
 * GET con estados de carga y error. `path` en null no consulta nada.
 * Con `vacioEn404`, un 404 del backend se toma como lista vacía.
 */
export function useApi(path, { vacioEn404 = false } = {}) {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(Boolean(path));

  const load = useCallback(async () => {
    if (!path) {
      setData(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      setData(await api(path));
    } catch (e) {
      // Este backend responde 404 (JSON) cuando un listado no tiene filas.
      // Un 404 sin JSON (proxy mal configurado) sí se sigue mostrando como error.
      if (vacioEn404 && e.status === 404 && e.deBackend) setData([]);
      else setError(e);
    } finally {
      setLoading(false);
    }
  }, [path]);

  useEffect(() => {
    load();
  }, [load]);

  return { data, error, loading, reload: load };
}
