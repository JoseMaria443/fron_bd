"use client";

import CrudPage from "@/components/CrudPage";
import { dinero } from "@/lib/format";

export default function Servicios() {
  return (
    <CrudPage
      title="Servicios"
      subtitle="Catálogo de servicios que se pueden vender."
      path="/services"
      recurso="servicios"
      singular="servicio"
      buscarPor={["nombre", "descripcion"]}
      columns={[
        { label: "Servicio", render: (r) => r.nombre },
        { label: "Descripción", render: (r) => <span className="muted">{r.descripcion}</span> },
        { label: "Precio", num: true, render: (r) => dinero(r.precio) },
      ]}
      fields={[
        { name: "nombre", label: "Nombre", maxLength: 64 },
        { name: "descripcion", label: "Descripción", type: "textarea", maxLength: 128 },
        { name: "precio", label: "Precio (MXN)", type: "number" },
      ]}
      vacio={{ titulo: "Aún no hay servicios", texto: "Agrega el primero con “Nuevo servicio”." }}
    />
  );
}
