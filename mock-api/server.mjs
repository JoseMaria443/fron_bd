// API simulada del backend (mismas rutas y formas JSON). Solo para ver el front sin backend.
// Usuarios: ceo@empresa.com / password123 (todo) y juan.emp@empresa.com / empleadopass (sin permisos).
// No verifica la firma del token a propósito. Puerto: PORT o 3000.
import http from "node:http";
import crypto from "node:crypto";

const b64 = (o) => Buffer.from(JSON.stringify(o)).toString("base64url");
const sign = (sub, ttl = 900) => {
  const h = b64({ alg: "HS256", typ: "JWT" }), p = b64({ sub, exp: Math.floor(Date.now() / 1000) + ttl });
  return `${h}.${p}.` + crypto.createHmac("sha256", "x").update(`${h}.${p}`).digest("base64url");
};
const users = {
  "ceo@empresa.com": { pw: "password123", id: "c1", all: true },
  "juan.emp@empresa.com": { pw: "empleadopass", id: "c5", all: false },
  "corto@empresa.com": { pw: "corto1234", id: "c9", all: true, ttl: 3 },
};
const S = ["a0000000-0000-0000-0000-000000000001", "a0000000-0000-0000-0000-000000000002"];
let offices = [{ id: S[0], nombre: "Sucursal Norte", ubicacion: "CDMX Norte", areas: 2 }, { id: S[1], nombre: "Sucursal Sur", ubicacion: "CDMX Sur", areas: 1 }];
let servicios = [
  { id: "d1", nombre: "Mantenimiento Básico", descripcion: "Limpieza y revisión general del equipo", precio: "500.00" },
  { id: "d2", nombre: "Formateo y SO", descripcion: "Respaldo, formateo e instalación", precio: "800.00" },
];
let paquetes = [{ id: "e1", nombre: "Paquete Puesta a Punto", descripcion: "Mantenimiento completo", precio: "1100.00", servicios: 2 }];
let clientes = [{ id: "c6", nombre: "Pedro Cliente", correo: "pedro@gmail.com", telefono: "5577665544" }];
let empleados = [
  { id: "c1", rol: "Ceo", nombre: "Carlos Slim", correo: "ceo@empresa.com", telefono: "5512345678", salario: "150000.00", estado: "Activo", sucursal: null, area: null },
  { id: "c5", rol: "Empleado", nombre: "Juan Empleado", correo: "juan.emp@empresa.com", telefono: "5599887766", salario: "12000.00", estado: "Activo", sucursal: "Sucursal Norte", area: "Atención a Clientes Norte" },
];
const areas = { [S[0]]: [{ id: "b1", nombre: "Atención a Clientes Norte", supervisor: "María Supervisor", empleados: 1 }, { id: "b2", nombre: "Soporte Técnico Norte", supervisor: null, empleados: 0 }], [S[1]]: [{ id: "b3", nombre: "Atención a Clientes Sur", supervisor: null, empleados: 0 }] };
const ventas = [
  { id: "f1", cliente: "Pedro Cliente", sucursal: "Sucursal Norte", estado: "Realizado", fecha: "2026-11-20 10:30:00", total: "1100.00" },
  { id: "f2", cliente: "Laura Cliente", sucursal: "Sucursal Sur", estado: "Pendiente", fecha: "2026-11-28 16:05:00", total: "800.00" },
];
const detalles = [{ id: "g1", concepto: "Paquete Puesta a Punto", descripcion: "Mantenimiento completo", tipo: "Paquete", cantidad: 1, precio: "1100.00", subtotal: "1100.00" }];
const movs = [
  { id: "m1", sucursal: S[0], area: "Atención a Clientes Norte", movimiento: "Compra Papelería", tipo: "Compra", costo: "1500.50", motivo: "Resurtido de hojas", fecha: "2026-11-02 09:00:00" },
  { id: "m2", sucursal: S[0], area: "Soporte Técnico Norte", movimiento: "Venta Excedente", tipo: "Venta", costo: "3000.00", motivo: "Venta de equipo usado", fecha: "2026-11-10 12:00:00" },
];

const send = (res, code, body) => { res.writeHead(code, { "content-type": "application/json" }); res.end(body === undefined ? "" : JSON.stringify(body)); };
const err = { 401: "Credenciales inválidas", 403: "No autorizado para realizar esta petición", 404: "No se encontró lo que se busca." };

http.createServer(async (req, res) => {
  const url = new URL(req.url, "http://x"); const p = url.pathname; const m = req.method;
  let raw = ""; for await (const c of req) raw += c; const body = raw ? JSON.parse(raw) : null;
  if (p === "/auth/login" && m === "POST") {
    const u = users[body.email];
    if (!u) return send(res, 404, { error: "No se encontró lo que se busca" });
    if (u.pw !== body.password) return send(res, 403, { error: err[403] });
    return send(res, 200, { access_token: sign(u.id, u.ttl), token_type: "Bearer" });
  }
  const auth = (req.headers.authorization || "").replace("Bearer ", "");
  let claims; try { claims = JSON.parse(Buffer.from(auth.split(".")[1], "base64url")); } catch { return send(res, 401, { error: err[401] }); }
  if (claims.exp * 1000 < Date.now()) return send(res, 401, { error: "Credenciales expiradas" });
  const user = Object.values(users).find((u) => u.id === claims.sub);
  if (!user.all) return send(res, 403, { error: err[403] });

  const seg = p.split("/").filter(Boolean); const [r, id] = seg;
  const crud = (list, set, mk) => {
    if (!id) { if (m === "GET") return send(res, 200, list()); if (m === "POST") { const n = { id: crypto.randomUUID(), ...mk(body) }; set([...list(), n]); return send(res, 200, n); } }
    else { if (m === "PATCH") { set(list().map((x) => (x.id === id ? { ...x, ...mk(body) } : x))); return send(res, 200, list().find((x) => x.id === id)); }
      if (m === "DELETE") { return send(res, 403, { error: err[403] }); } if (m === "GET") return send(res, 200, list().find((x) => x.id === id)); }
  };
  if (r === "services" && id && m === "GET") return send(res, 200, servicios);
  if (r === "services") return crud(() => servicios, (v) => (servicios = v), (b) => ({ nombre: b.nombre, descripcion: b.descripcion, precio: Number(b.precio).toFixed(2) }));
  if (r === "packs") return crud(() => paquetes, (v) => (paquetes = v), (b) => ({ nombre: b.nombre, descripcion: b.descripcion, precio: Number(b.precio).toFixed(2), servicios: 0 }));
  if (r === "offices") return crud(() => offices, (v) => (offices = v), (b) => ({ nombre: b.nombre, ubicacion: b.ubicacion, areas: 0 }));
  if (r === "clients") return crud(() => clientes, (v) => (clientes = v), (b) => ({ nombre: b.nombre, correo: b.correo, telefono: b.telefono }));
  if (r === "employees") { return crud(() => empleados, (v) => (empleados = v), (b) => ({ rol: b.rol, nombre: b.nombre, correo: b.correo, telefono: b.telefono, salario: b.salario, estado: b.estado, sucursal: null, area: null })); }
  if (r === "departments") return send(res, 200, areas[id] || []);
  if (r === "sales") return send(res, 200, id ? ventas.find((v) => v.id === id) : ventas);
  if (r === "details") return send(res, 200, detalles);
  if (r === "movements") return send(res, 200, movs.filter((x) => x.sucursal === id));
  send(res, 404, { error: err[404] });
}).listen(Number(process.env.PORT) || 3000, "127.0.0.1", () => console.log("API simulada en http://127.0.0.1:" + (process.env.PORT || 3000)));
