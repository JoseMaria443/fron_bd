"use client";

import CrudPage from "@/components/CrudPage";

export default function Clientes() {
  return (
    <CrudPage
      title="Clientes"
      subtitle="Datos de contacto de los clientes."
      path="/clients"
      recurso="clientes"
      singular="cliente"
      buscarPor={["nombre", "correo", "telefono"]}
      columns={[
        { label: "Nombre", render: (r) => r.nombre },
        { label: "Correo", render: (r) => r.correo },
        { label: "Teléfono", render: (r) => r.telefono },
      ]}
      fields={[
        { name: "nombre", label: "Nombre", maxLength: 64 },
        { name: "correo", label: "Correo", type: "email", maxLength: 64 },
        {
          name: "telefono",
          label: "Teléfono",
          maxLength: 10,
          pattern: "[0-9]{10}",
          title: "10 dígitos, sin espacios",
          hint: "10 dígitos, sin espacios.",
          inputMode: "numeric",
        },
      ]}
      vacio={{ titulo: "Aún no hay clientes", texto: "Agrega el primero con “Nuevo cliente”." }}
    />
  );
}
