"use client";

import { use } from "react";
import Link from "next/link";
import { useApi } from "@/lib/useApi";
import { dinero, fecha } from "@/lib/format";
import { Estado, PageHead, Pill } from "@/components/ui";

export default function DetalleVenta({ params }) {
  const { id } = use(params);
  const venta = useApi(`/sales/${id}`);
  const lineas = useApi(`/sales/${id}/details`);
  const v = venta.data;

  return (
    <>
      <PageHead
        title={v ? `Venta de ${v.cliente}` : "Venta"}
        crumb={<div className="crumb"><Link href="/ventas">Ventas</Link></div>}
      />

      {venta.error && <div className="alert error" role="alert">{venta.error.message}</div>}

      {v && (
        <dl className="summary">
          <div><dt>Fecha</dt><dd>{fecha(v.created_at)}</dd></div>
          <div><dt>Sucursal</dt><dd>{v.sucursal}</dd></div>
          <div><dt>Estado</dt><dd><Pill valor={v.estado} /></dd></div>
          <div><dt>Total</dt><dd>{dinero(v.total)}</dd></div>
        </dl>
      )}

      <div className="card">
        <Estado
          loading={lineas.loading}
          error={lineas.error}
          onRetry={lineas.reload}
          empty={!lineas.loading && !lineas.error && (lineas.data || []).length === 0}
          emptyTitle="Esta venta no tiene renglones"
          emptyText="Todavía no se agregaron servicios ni paquetes."
        />
        {lineas.data && lineas.data.length > 0 && (
          <div className="table-wrap">
            <table>
              <thead>
                <tr><th>Concepto</th><th>Tipo</th><th className="num">Cantidad</th><th className="num">Precio</th><th className="num">Subtotal</th></tr>
              </thead>
              <tbody>
                {lineas.data.map((l) => (
                  <tr key={l.id}>
                    <td>
                      {l.concepto}
                      <div className="sub-text">{l.descripcion}</div>
                    </td>
                    <td>{l.tipo}</td>
                    <td className="num">{l.cantidad}</td>
                    <td className="num">{dinero(l.precio)}</td>
                    <td className="num">{dinero(l.subtotal)}</td>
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
