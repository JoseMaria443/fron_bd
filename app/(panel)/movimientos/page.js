"use client";

import { Suspense, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useApi } from "@/lib/useApi";
import { dinero, fecha } from "@/lib/format";
import { Estado, Field, PageHead, Pill } from "@/components/ui";

export default function MovimientosPage() {
  return (
    <Suspense>
      <Movimientos />
    </Suspense>
  );
}

function Movimientos() {
  const inicial = useSearchParams().get("sucursal") || "";
  const [sucursal, setSucursal] = useState(inicial);
  const sucursales = useApi("/offices", { vacioEn404: true });
  const movs = useApi(sucursal ? `/movements/${sucursal}` : null, { vacioEn404: true });

  const totales = useMemo(() => {
    const t = { gastos: 0, ingresos: 0 };
    for (const m of movs.data || []) {
      if (m.tipo === "Venta") t.ingresos += Number(m.costo);
      else t.gastos += Number(m.costo);
    }
    return t;
  }, [movs.data]);

  return (
    <>
      <PageHead title="Movimientos" subtitle="Gastos e ingresos internos de una sucursal." />

      <div style={{ maxWidth: 320 }}>
        <Field label="Sucursal">
          {(id) => (
            <select id={id} className="input" value={sucursal} onChange={(e) => setSucursal(e.target.value)}>
              <option value="">Elige una sucursal</option>
              {(sucursales.data || []).map((s) => (
                <option key={s.id} value={s.id}>{s.nombre}</option>
              ))}
            </select>
          )}
        </Field>
      </div>
      {sucursales.error && <div className="alert error" role="alert">{sucursales.error.message}</div>}

      {sucursal && (
        <>
          {movs.data && movs.data.length > 0 && (
            <dl className="summary">
              <div><dt>Gastos</dt><dd>{dinero(totales.gastos)}</dd></div>
              <div><dt>Ingresos</dt><dd>{dinero(totales.ingresos)}</dd></div>
              <div><dt>Balance</dt><dd>{dinero(totales.ingresos - totales.gastos)}</dd></div>
            </dl>
          )}
          <div className="card">
            <Estado
              loading={movs.loading}
              error={movs.error}
              onRetry={movs.reload}
              empty={!movs.loading && !movs.error && (movs.data || []).length === 0}
              emptyTitle="Sin movimientos"
              emptyText="Esta sucursal no tiene gastos ni ingresos registrados."
            />
            {movs.data && movs.data.length > 0 && (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr><th>Fecha</th><th>Área</th><th>Movimiento</th><th>Tipo</th><th>Motivo</th><th className="num">Monto</th></tr>
                  </thead>
                  <tbody>
                    {[...movs.data]
                      .sort((a, b) => String(b.fecha).localeCompare(String(a.fecha)))
                      .map((m) => (
                        <tr key={m.id}>
                          <td>{fecha(m.fecha)}</td>
                          <td>{m.area}</td>
                          <td>{m.movimiento}</td>
                          <td><Pill valor={m.tipo} /></td>
                          <td className="muted">{m.motivo}</td>
                          <td className="num">{dinero(m.costo)}</td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </>
  );
}
