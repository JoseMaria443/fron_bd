"use client";

import { use } from "react";
import Link from "next/link";
import { useApi } from "@/lib/useApi";
import { Estado, PageHead } from "@/components/ui";

export default function Sucursal({ params }) {
  const { id } = use(params);
  const suc = useApi(`/offices/${id}`);
  const areas = useApi(`/offices/${id}/departments`, { vacioEn404: true });

  return (
    <>
      <PageHead
        title={suc.data?.nombre || "Sucursal"}
        subtitle={suc.data?.ubicacion}
        crumb={<div className="crumb"><Link href="/sucursales">Sucursales</Link></div>}
      >
        <Link className="btn" href={`/movimientos?sucursal=${id}`}>Ver movimientos</Link>
      </PageHead>

      {suc.error && <div className="alert error" role="alert">{suc.error.message}</div>}

      <h2 style={{ fontSize: 18, margin: "8px 0 10px" }}>Áreas</h2>
      <div className="card">
        <Estado
          loading={areas.loading}
          error={areas.error}
          onRetry={areas.reload}
          empty={!areas.loading && !areas.error && (areas.data || []).length === 0}
          emptyTitle="Esta sucursal no tiene áreas"
          emptyText="Las áreas se crean desde la base de datos."
        />
        {areas.data && areas.data.length > 0 && (
          <div className="table-wrap">
            <table>
              <thead>
                <tr><th>Área</th><th>Supervisor</th><th className="num">Empleados</th></tr>
              </thead>
              <tbody>
                {areas.data.map((a) => (
                  <tr key={a.id}>
                    <td>{a.nombre}</td>
                    <td>{a.supervisor || <span className="muted">Sin supervisor</span>}</td>
                    <td className="num">{a.empleados}</td>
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
