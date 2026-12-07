"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { api } from "@/lib/api";
import { useApi } from "@/lib/useApi";
import { usePuedeEscribir } from "@/lib/permisos";
import Modal from "@/components/Modal";
import { Estado, Field, PageHead } from "@/components/ui";

// `valor` es lo que acepta el back al guardar (TipoArea); la BD lo devuelve en mayúsculas.
const TIPOS = [
  { valor: "Ventas", etiqueta: "Ventas" },
  { valor: "Rrhh", etiqueta: "Recursos humanos" },
  { valor: "Contaduria", etiqueta: "Contaduría" },
  { valor: "Otro", etiqueta: "Otra" },
];
const tipoDe = (t) => TIPOS.find((x) => x.valor.toUpperCase() === String(t).toUpperCase());

export default function Areas() {
  const deptos = useApi("/departments"); // GET /departments: áreas visibles (cualquier sesión)
  const sucs = useApi("/offices"); // solo Gerente/RRHH/CEO; si responde 403 se omite
  const puedeEscribir = usePuedeEscribir("sucursales"); // alta, edición y baja de áreas: solo CEO
  const [extra, setExtra] = useState({}); // id área -> { supervisor, empleados }
  const [hayExtra, setHayExtra] = useState(false);
  const [editando, setEditando] = useState(null); // null | {} | fila
  const [borrando, setBorrando] = useState(null);

  const nombreSuc = useMemo(
    () => Object.fromEntries((sucs.data || []).map((s) => [s.id, s.nombre])),
    [sucs.data]
  );

  // Supervisor y nº de empleados: GET /offices/{id}/departments (Supervisor/Gerente/CEO).
  // Se consulta una vez por sucursal; si el rol no tiene permiso, esas columnas no se muestran.
  useEffect(() => {
    if (!deptos.data) return;
    let cancelado = false;
    const ids = [...new Set(deptos.data.map((a) => a.id_sucursal))];
    Promise.allSettled(ids.map((id) => api(`/offices/${id}/departments`))).then((rs) => {
      if (cancelado) return;
      const mapa = {};
      let alguno = false;
      rs.forEach((r) => {
        if (r.status !== "fulfilled") return;
        alguno = true;
        (r.value || []).forEach((a) => (mapa[a.id] = { supervisor: a.supervisor, empleados: a.empleados }));
      });
      setExtra(mapa);
      setHayExtra(alguno);
    });
    return () => {
      cancelado = true;
    };
  }, [deptos.data]);

  const filas = deptos.data || [];
  const recargar = () => deptos.reload();

  return (
    <>
      <PageHead title="Áreas" subtitle="Áreas de las sucursales, su tipo y su supervisor.">
        {puedeEscribir && (
          <button className="btn primary" onClick={() => setEditando({})}>Nueva área</button>
        )}
      </PageHead>

      <div className="card">
        <Estado
          loading={deptos.loading}
          error={deptos.error}
          onRetry={deptos.reload}
          empty={!deptos.loading && !deptos.error && filas.length === 0}
          emptyTitle="Aún no hay áreas"
          emptyText={puedeEscribir ? "Crea la primera con «Nueva área»." : "Todavía no se registran áreas."}
        />
        {filas.length > 0 && (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Área</th><th>Tipo</th><th>Sucursal</th>
                  {hayExtra && <><th>Supervisor</th><th className="num">Empleados</th></>}
                  {puedeEscribir && <th />}
                </tr>
              </thead>
              <tbody>
                {filas.map((a) => (
                  <tr key={a.id}>
                    <td>{a.nombre}</td>
                    <td>{tipoDe(a.tipo)?.etiqueta ?? <span className="muted">—</span>}</td>
                    <td>
                      {nombreSuc[a.id_sucursal] ? (
                        <Link href={`/sucursales/${a.id_sucursal}`}>{nombreSuc[a.id_sucursal]}</Link>
                      ) : (
                        <span className="muted">—</span>
                      )}
                    </td>
                    {hayExtra && (
                      <>
                        <td>{extra[a.id]?.supervisor || <span className="muted">Sin supervisor</span>}</td>
                        <td className="num">{extra[a.id]?.empleados ?? "—"}</td>
                      </>
                    )}
                    {puedeEscribir && (
                      <td className="actions">
                        <button className="btn small" onClick={() => setEditando(a)}>Editar</button>
                        <button className="btn small danger" onClick={() => setBorrando(a)}>Eliminar</button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <FormArea
        key={editando?.id || (editando ? "nueva" : "cerrado")}
        abierto={editando !== null}
        fila={editando}
        sucursales={sucs.data || []}
        onClose={() => setEditando(null)}
        onSaved={() => {
          setEditando(null);
          recargar();
        }}
      />
      <BorrarArea
        fila={borrando}
        onClose={() => setBorrando(null)}
        onDeleted={() => {
          setBorrando(null);
          recargar();
        }}
      />
    </>
  );
}

function FormArea({ abierto, fila, sucursales, onClose, onSaved }) {
  const esNueva = !fila?.id;
  const [sucursal, setSucursal] = useState("");
  const [nombre, setNombre] = useState(fila?.nombre ?? "");
  const [tipo, setTipo] = useState(tipoDe(fila?.tipo)?.valor ?? "Otro");
  const [error, setError] = useState(null);
  const [guardando, setGuardando] = useState(false);

  async function enviar(e) {
    e.preventDefault();
    setError(null);
    setGuardando(true);
    try {
      if (esNueva) {
        await api("/departments", { method: "POST", body: { id_sucursal: sucursal, nombre: nombre.trim(), tipo } });
      } else {
        await api(`/departments/${fila.id}`, { method: "PATCH", body: { nombre: nombre.trim(), tipo } });
      }
      onSaved();
    } catch (err) {
      setError(err.status === 409 ? "Ya existe un área con ese nombre en esta sucursal." : err.message);
    } finally {
      setGuardando(false);
    }
  }

  return (
    <Modal open={abierto} title={esNueva ? "Nueva área" : "Editar área"} onClose={onClose}>
      <form onSubmit={enviar}>
        {error && <div className="alert error" role="alert">{error}</div>}
        {esNueva && (
          <Field label="Sucursal" hint="Se necesita para crear el área; no se puede cambiar después.">
            {(id) => (
              <select id={id} className="input" required value={sucursal} onChange={(e) => setSucursal(e.target.value)}>
                <option value="" disabled>Selecciona una sucursal</option>
                {sucursales.map((s) => (
                  <option key={s.id} value={s.id}>{s.nombre}</option>
                ))}
              </select>
            )}
          </Field>
        )}
        <Field label="Nombre">
          {(id) => <input id={id} className="input" required maxLength={64} value={nombre} onChange={(e) => setNombre(e.target.value)} />}
        </Field>
        <Field label="Tipo" hint="Define qué permisos tiene su personal (ventas, recursos humanos o contaduría).">
          {(id) => (
            <select id={id} className="input" value={tipo} onChange={(e) => setTipo(e.target.value)}>
              {TIPOS.map((t) => (
                <option key={t.valor} value={t.valor}>{t.etiqueta}</option>
              ))}
            </select>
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

function BorrarArea({ fila, onClose, onDeleted }) {
  const [error, setError] = useState(null);
  const [trabajando, setTrabajando] = useState(false);
  const cerrar = () => {
    setError(null);
    onClose();
  };

  async function borrar() {
    setError(null);
    setTrabajando(true);
    try {
      await api(`/departments/${fila.id}`, { method: "DELETE" });
      onDeleted();
    } catch (err) {
      setError(err.status === 409 || err.status === 422 ? "No se puede eliminar: el área tiene empleados o movimientos." : err.message);
    } finally {
      setTrabajando(false);
    }
  }

  return (
    <Modal open={Boolean(fila)} title="Eliminar área" onClose={cerrar}>
      {error && <div className="alert error" role="alert">{error}</div>}
      <p>Se eliminará <strong>{fila?.nombre}</strong>. Esta acción no se puede deshacer.</p>
      <div className="dlg-foot" style={{ marginTop: 18 }}>
        <button className="btn" onClick={cerrar}>Cancelar</button>
        <button className="btn danger" onClick={borrar} disabled={trabajando}>{trabajando ? "Eliminando…" : "Eliminar"}</button>
      </div>
    </Modal>
  );
}
