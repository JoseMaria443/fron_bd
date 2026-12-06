"use client";

import { useState } from "react";
import CrudPage from "@/components/CrudPage";
import Modal from "@/components/Modal";
import { Estado } from "@/components/ui";
import { useApi } from "@/lib/useApi";
import { dinero } from "@/lib/format";

export default function Paquetes() {
  const [ver, setVer] = useState(null);

  return (
    <>
      <CrudPage
        title="Paquetes"
        subtitle="Servicios agrupados con un precio único."
        path="/packs"
        recurso="paquetes"
        singular="paquete"
        buscarPor={["nombre", "descripcion"]}
        columns={[
          { label: "Paquete", render: (r) => r.nombre },
          { label: "Descripción", render: (r) => <span className="muted">{r.descripcion}</span> },
          { label: "Servicios", num: true, render: (r) => r.servicios ?? 0 },
          { label: "Precio", num: true, render: (r) => dinero(r.precio) },
        ]}
        fields={[
          { name: "nombre", label: "Nombre", maxLength: 64 },
          { name: "descripcion", label: "Descripción", type: "textarea", maxLength: 128 },
          { name: "precio", label: "Precio (MXN)", type: "number" },
        ]}
        rowActions={(r) => (
          <button className="btn small" onClick={() => setVer(r)}>Ver servicios</button>
        )}
        vacio={{ titulo: "Aún no hay paquetes", texto: "Agrega el primero con “Nuevo paquete”." }}
      />
      <Modal open={Boolean(ver)} title={ver ? `Incluye · ${ver.nombre}` : ""} onClose={() => setVer(null)}>
        {ver && <Contenido id={ver.id} />}
      </Modal>
    </>
  );
}

function Contenido({ id }) {
  const { data, error, loading, reload } = useApi(`/packs/${id}/services`);
  return (
    <>
      <Estado
        loading={loading}
        error={error}
        onRetry={reload}
        empty={!loading && !error && (data || []).length === 0}
        emptyTitle="Este paquete no tiene servicios"
        emptyText="La base de datos aún no tiene servicios asignados a él."
      />
      {data && data.length > 0 && (
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>Servicio</th><th className="num">Precio</th></tr>
            </thead>
            <tbody>
              {data.map((s) => (
                <tr key={s.id}>
                  <td>
                    {s.nombre}
                    <div className="sub-text">{s.descripcion}</div>
                  </td>
                  <td className="num">{dinero(s.precio)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
