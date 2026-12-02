const mxn = new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN" });

export function dinero(v) {
  const n = Number(v);
  return Number.isFinite(n) ? mxn.format(n) : "—";
}

/** "2026-12-01 17:07:00" -> "1 dic 2026, 17:07" */
export function fecha(v) {
  if (!v) return "—";
  const d = new Date(String(v).replace(" ", "T"));
  if (Number.isNaN(d.getTime())) return String(v);
  return d.toLocaleString("es-MX", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}
