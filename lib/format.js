const mxn = new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN" });

export function dinero(v) {
  const n = Number(v);
  return Number.isFinite(n) ? mxn.format(n) : "—";
}

/** Acepta [año, día_del_año, h, m, s, ns] (ventas) o "YYYY-MM-DD HH:MM:SS" (movimientos). */
function aFecha(v) {
  if (!v) return null;
  if (Array.isArray(v)) {
    const [anio, diaAnio, h = 0, mi = 0, s = 0] = v;
    return new Date(anio, 0, diaAnio, h, mi, s); // día 335 desborda a 1 de diciembre
  }
  const d = new Date(String(v).replace(" ", "T"));
  return Number.isNaN(d.getTime()) ? null : d;
}

/** Marca de tiempo para ordenar (0 si no hay fecha). */
export function tiempo(v) {
  return aFecha(v)?.getTime() ?? 0;
}

export function fecha(v) {
  const d = aFecha(v);
  if (!d) return v ? String(v) : "—";
  return d.toLocaleString("es-MX", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}
