"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useApi } from "@/lib/useApi";
import { dinero, fecha, tiempo } from "@/lib/format";
import { Estado, PageHead, Pill } from "@/components/ui";

const ESTADOS = ["Todas", "Pendiente", "Realizado", "Cancelado"];

export default function Ventas() {
  const { data, error, loading, reload } = useApi("/sales");
  const [estado, setEstado] = useState("Todas");
  const [q, setQ] = useState("");

  const filas = useMemo(() => {
    const t = q.trim().toLowerCase();
    return (data || [])
      .filter((v) => estado === "Todas" || String(v.estado).toLowerCase() === estado.toLowerCase())
      .filter((v) => !t || `${v.cliente} ${v.sucursal}`.toLowerCase().includes(t))
      .sort((a, b) => tiempo(b.created_at) - tiempo(a.created_at));
  }, [data, estado, q]);

  return (
    <>
      <PageHead title="Ventas" subtitle="Ventas con su cliente, sucursal y total, de la más reciente a la más antigua." />

      <div className="toolbar">
        <div className="chips" role="group" aria-label="Filtrar por estado">
          {ESTADOS.map((e) => (
            <button key={e} className="chip" aria-pressed={estado === e} onClick={() => setEstado(e)}>
              {e}
            </button>
          ))}
        </div>
        <input
          className="input"
          type="search"
          placeholder="Buscar cliente o sucursal"
          aria-label="Buscar cliente o sucursal"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
      </div>

      <div className="card">
        <Estado
          loading={loading}
          error={error}
          onRetry={reload}
          empty={!loading && !error && filas.length === 0}
          emptyTitle={(data || []).length ? "Sin resultados" : "Aún no hay ventas"}
          emptyText={(data || []).length ? "Cambia el filtro o la búsqueda." : ""}
        />
        {!loading && !error && filas.length > 0 && (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Fecha</th><th>Cliente</th><th>Sucursal</th><th>Estado</th><th className="num">Total</th><th />
                </tr>
              </thead>
              <tbody>
                {filas.map((v) => (
                  <tr key={v.id}>
                    <td>{fecha(v.created_at)}</td>
                    <td>{v.cliente}</td>
                    <td>{v.sucursal}</td>
                    <td><Pill valor={v.estado} /></td>
                    <td className="num">{dinero(v.total)}</td>
                    <td className="actions"><Link className="btn small" href={`/ventas/${v.id}`}>Ver detalle</Link></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}
