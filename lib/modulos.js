// Secciones del panel. Cada una se muestra solo si el usuario puede leerla
// (ver lib/permisos.js).
export const MODULOS = [
  { href: "/ventas", recurso: "ventas", nombre: "Ventas", desc: "Ventas por sucursal y su detalle." },
  { href: "/clientes", recurso: "clientes", nombre: "Clientes", desc: "Datos de contacto de los clientes." },
  { href: "/servicios", recurso: "servicios", nombre: "Servicios", desc: "Catálogo de servicios y precios." },
  { href: "/paquetes", recurso: "paquetes", nombre: "Paquetes", desc: "Paquetes de servicios y su precio." },
  { href: "/sucursales", recurso: "sucursales", nombre: "Sucursales", desc: "Sucursales y sus áreas." },
  { href: "/areas", recurso: "areas", nombre: "Áreas", desc: "Áreas, su tipo y supervisor." },
  { href: "/empleados", recurso: "empleados", nombre: "Empleados", desc: "Personal, puestos y estado." },
  { href: "/movimientos", recurso: "movimientos", nombre: "Movimientos", desc: "Gastos e ingresos por sucursal." },
];
