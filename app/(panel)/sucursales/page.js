"use client";

import Link from "next/link";
import CrudPage from "@/components/CrudPage";

export default function Sucursales() {
  return (
    <CrudPage
      title="Sucursales"
      subtitle="Sucursales de la empresa y sus áreas."
      genero="a"
      path="/offices"
      recurso="sucursales"
      singular="sucursal"
      columns={[
        {
          label: "Sucursal",
          render: (r) => <Link href={`/sucursales/${r.id}`}>{r.nombre}</Link>,
        },
        { label: "Ubicación", render: (r) => r.ubicacion },
        { label: "Áreas", num: true, render: (r) => r.areas },
      ]}
      fields={[
        { name: "nombre", label: "Nombre", maxLength: 32 },
        { name: "ubicacion", label: "Ubicación", maxLength: 32 },
      ]}
      vacio={{ titulo: "Aún no hay sucursales", texto: "Agrega la primera con “Nueva sucursal”." }}
    />
  );
}
