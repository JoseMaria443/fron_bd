"use client";

import { useEffect, useMemo, useState } from "react";
import { api } from "@/lib/api";
import { useApi } from "@/lib/useApi";
import { dinero } from "@/lib/format";
import Modal from "@/components/Modal";
import { Estado, Field, PageHead, Pill } from "@/components/ui";

const ROLES = ["Ceo", "Gerente", "Supervisor", "Empleado"];
const ESTADOS = ["Activo", "Pausado", "Baja"];

export default function Empleados() {
  const { data, error, loading, reload } = useApi("/employees", { vacioEn404: true });
  const [editando, setEditando] = useState(null); // null | {} | fila
  const [borrando, setBorrando] = useState(null);
  const [q, setQ] = useState("");

  const filas = useMemo(() => {
    const t = q.trim().toLowerCase();
    return (data || []).filter(
      (e) => !t || `${e.nombre} ${e.correo} ${e.area ?? ""} ${e.sucursal ?? ""}`.toLowerCase().includes(t)
    );
  }, [data, q]);

  return (
    <>
      <PageHead title="Empleados" subtitle="Personal de la empresa, su puesto y su estado.">
        <button className="btn primary" onClick={() => setEditando({})}>Nuevo empleado</button>
      </PageHead>

      {(data || []).length > 0 && (
        <div className="toolbar">
          <input className="input" type="search" placeholder="Buscar" aria-label="Buscar" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
      )}

      <div className="card">
        <Estado
          loading={loading}
          error={error}
          onRetry={reload}
          empty={!loading && !error && filas.length === 0}
          emptyTitle={q ? "Sin resultados" : "Aún no hay empleados"}
          emptyText={q ? "Prueba con otra búsqueda." : "Agrega el primero con “Nuevo empleado”."}
        />
        {!loading && !error && filas.length > 0 && (
          <div className="table-wrap">
            <table>
              <thead>
                <tr><th>Nombre</th><th>Puesto</th><th>Ubicación</th><th>Estado</th><th className="num">Salario</th><th /></tr>
              </thead>
              <tbody>
                {filas.map((e) => (
                  <tr key={e.id}>
                    <td>
                      {e.nombre}
                      <div className="sub-text">{e.correo}</div>
                    </td>
                    <td>{e.rol}</td>
                    <td>
                      {e.area || e.sucursal || <span className="muted">—</span>}
                      {e.area && e.sucursal && <div className="sub-text">{e.sucursal}</div>}
                    </td>
                    <td><Pill valor={e.estado} /></td>
                    <td className="num">{e.salario ? dinero(e.salario) : <span className="muted">—</span>}</td>
                    <td className="actions">
                      <button className="btn small" onClick={() => setEditando(e)}>Editar</button>
                      <button className="btn small danger" onClick={() => setBorrando(e)}>Eliminar</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <EmpleadoForm
        key={editando?.id || (editando ? "nuevo" : "cerrado")}
        fila={editando}
        onClose={() => setEditando(null)}
        onSaved={() => { setEditando(null); reload(); }}
      />
      <Borrar fila={borrando} onClose={() => setBorrando(null)} onDeleted={() => { setBorrando(null); reload(); }} />
    </>
  );
}

/** Sucursales y áreas (con sus ids) para los selectores del formulario. */
function useUbicaciones(activo) {
  const [datos, setDatos] = useState({ sucursales: [], areas: [], listo: false, error: null });

  useEffect(() => {
    if (!activo) return;
    let cancelado = false;
    (async () => {
      try {
        // El backend responde 404 (JSON) cuando no hay filas: se toma como lista vacía.
        const vacio404 = (e) => {
          if (e.status === 404 && e.deBackend) return [];
          throw e;
        };
        const sucursales = await api("/offices").catch(vacio404);
        const porSucursal = await Promise.all(
          sucursales.map(async (s) =>
            (await api(`/departments/${s.id}`).catch(vacio404)).map((a) => ({ ...a, sucursal: s.nombre }))
          )
        );
        if (!cancelado) setDatos({ sucursales, areas: porSucursal.flat(), listo: true, error: null });
      } catch (e) {
        if (!cancelado) setDatos({ sucursales: [], areas: [], listo: true, error: e });
      }
    })();
    return () => { cancelado = true; };
  }, [activo]);

  return datos;
}

function EmpleadoForm({ fila, onClose, onSaved }) {
  const abierto = fila !== null;
  const esNuevo = !fila?.id;
  const ubic = useUbicaciones(abierto);

  const [v, setV] = useState({
    rol: fila?.rol && ROLES.includes(fila.rol) ? fila.rol : "Empleado",
    nombre: fila?.nombre ?? "",
    correo: fila?.correo ?? "",
    telefono: fila?.telefono ?? "",
    contrasenna: "",
    salario: fila?.salario ? Number(fila.salario) : "",
    estado: fila?.estado ?? "Activo",
    sucursal: "",
    area: "",
  });
  const [error, setError] = useState(null);
  const [guardando, setGuardando] = useState(false);

  // El backend entrega nombres de área/sucursal; aquí los convertimos a id.
  useEffect(() => {
    if (!ubic.listo || !fila?.id) return;
    setV((p) => ({
      ...p,
      sucursal: ubic.sucursales.find((s) => s.nombre === fila.sucursal)?.id ?? "",
      area: ubic.areas.find((a) => a.nombre === fila.area)?.id ?? "",
    }));
  }, [ubic.listo]); // eslint-disable-line react-hooks/exhaustive-deps

  const set = (k) => (e) => setV({ ...v, [k]: e.target.value });
  const pideSucursal = v.rol === "Gerente";
  const pideArea = v.rol === "Supervisor" || v.rol === "Empleado";

  async function enviar(e) {
    e.preventDefault();
    setError(null);
    setGuardando(true);
    try {
      const body = {
        rol: v.rol,
        nombre: v.nombre,
        correo: v.correo,
        telefono: v.telefono,
        contrasenna: v.contrasenna,
        salario: v.salario === "" ? null : Number(v.salario),
        estado: v.estado,
        sucursal: pideSucursal ? v.sucursal : null,
        area: pideArea ? v.area : null,
        supervisor: pideArea ? v.rol === "Supervisor" : null,
      };
      await api(esNuevo ? "/employees" : `/employees/${fila.id}`, { method: esNuevo ? "POST" : "PATCH", body });
      onSaved();
    } catch (err) {
      setError(err.message);
    } finally {
      setGuardando(false);
    }
  }

  return (
    <Modal open={abierto} title={esNuevo ? "Nuevo empleado" : "Editar empleado"} onClose={onClose}>
      <form onSubmit={enviar}>
        {error && <div className="alert error" role="alert">{error}</div>}
        {ubic.error && <div className="alert error" role="alert">No se pudieron cargar las sucursales y áreas: {ubic.error.message}</div>}

        <div className="cols">
          <Field label="Puesto">
            {(id) => (
              <select id={id} className="input" value={v.rol} onChange={set("rol")}>
                {ROLES.map((r) => <option key={r}>{r}</option>)}
              </select>
            )}
          </Field>
          <Field label="Estado">
            {(id) => (
              <select id={id} className="input" value={v.estado} onChange={set("estado")}>
                {ESTADOS.map((r) => <option key={r}>{r}</option>)}
              </select>
            )}
          </Field>
        </div>

        <Field label="Nombre">
          {(id) => <input id={id} className="input" required maxLength={64} value={v.nombre} onChange={set("nombre")} />}
        </Field>
        <Field label="Correo">
          {(id) => <input id={id} className="input" type="email" required maxLength={64} value={v.correo} onChange={set("correo")} />}
        </Field>
        <div className="cols">
          <Field label="Teléfono" hint="10 dígitos, sin espacios.">
            {(id) => (
              <input id={id} className="input" required maxLength={10} pattern="[0-9]{10}" title="10 dígitos, sin espacios" inputMode="numeric" value={v.telefono} onChange={set("telefono")} />
            )}
          </Field>
          <Field label="Salario (MXN)">
            {(id) => <input id={id} className="input" type="number" min="0.01" step="0.01" value={v.salario} onChange={set("salario")} />}
          </Field>
        </div>

        {pideSucursal && (
          <Field label="Sucursal">
            {(id) => (
              <select id={id} className="input" required value={v.sucursal} onChange={set("sucursal")}>
                <option value="">Elige una sucursal</option>
                {ubic.sucursales.map((s) => <option key={s.id} value={s.id}>{s.nombre}</option>)}
              </select>
            )}
          </Field>
        )}
        {pideArea && (
          <Field
            label="Área"
            hint={
              ubic.listo && ubic.areas.length === 0
                ? "No hay áreas registradas en las sucursales."
                : v.rol === "Supervisor"
                  ? "Solo puede haber un supervisor por área."
                  : undefined
            }
          >
            {(id) => (
              <select
                id={id}
                className="input"
                required
                disabled={!ubic.listo || ubic.areas.length === 0}
                value={v.area}
                onChange={set("area")}
              >
                <option value="">
                  {!ubic.listo
                    ? "Cargando áreas…"
                    : ubic.areas.length === 0
                      ? "Sin áreas disponibles"
                      : "Elige un área"}
                </option>
                {ubic.areas.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.sucursal} · {a.nombre}
                  </option>
                ))}
              </select>
            )}
          </Field>
        )}

        <Field
          label="Contraseña"
          hint={esNuevo ? "Mínimo 8 caracteres." : "Escríbela de nuevo: el servidor la vuelve a guardar en cada edición."}
        >
          {(id) => (
            <input id={id} className="input" type="password" required minLength={8} autoComplete="new-password" value={v.contrasenna} onChange={set("contrasenna")} />
          )}
        </Field>

        <div className="dlg-foot">
          <button type="button" className="btn" onClick={onClose}>Cancelar</button>
          <button type="submit" className="btn primary" disabled={guardando}>{guardando ? "Guardando…" : "Guardar"}</button>
        </div>
      </form>
    </Modal>
  );
}

function Borrar({ fila, onClose, onDeleted }) {
  const [error, setError] = useState(null);
  const [trabajando, setTrabajando] = useState(false);
  const cerrar = () => { setError(null); onClose(); };

  async function borrar() {
    setError(null);
    setTrabajando(true);
    try {
      await api(`/employees/${fila.id}`, { method: "DELETE" });
      onDeleted();
    } catch (err) {
      setError(err.message);
    } finally {
      setTrabajando(false);
    }
  }

  return (
    <Modal open={Boolean(fila)} title="Eliminar empleado" onClose={cerrar}>
      {error && <div className="alert error" role="alert">{error}</div>}
      <p>Se eliminará a <strong>{fila?.nombre}</strong>. Esta acción no se puede deshacer.</p>
      <div className="dlg-foot" style={{ marginTop: 18 }}>
        <button className="btn" onClick={cerrar}>Cancelar</button>
        <button className="btn danger" onClick={borrar} disabled={trabajando}>{trabajando ? "Eliminando…" : "Eliminar"}</button>
      </div>
    </Modal>
  );
}
