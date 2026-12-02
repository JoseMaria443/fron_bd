// Secciones del panel. El backend no devuelve el rol del usuario, así que
// por ahora todas se muestran y cada pantalla avisa si el usuario no tiene
// permiso (403). Cuando exista un GET /me, aquí se filtra por rol.
export const MODULOS = [
  { href: "/ventas", nombre: "Ventas", desc: "Ventas por sucursal y su detalle." },
  { href: "/clientes", nombre: "Clientes", desc: "Datos de contacto de los clientes." },
  { href: "/servicios", nombre: "Servicios", desc: "Catálogo de servicios y precios." },
  { href: "/paquetes", nombre: "Paquetes", desc: "Paquetes de servicios y su precio." },
  { href: "/sucursales", nombre: "Sucursales", desc: "Sucursales y sus áreas." },
  { href: "/empleados", nombre: "Empleados", desc: "Personal, puestos y estado." },
  { href: "/movimientos", nombre: "Movimientos", desc: "Gastos e ingresos por sucursal." },
];
