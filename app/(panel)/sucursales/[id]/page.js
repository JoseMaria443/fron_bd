"use client";

import { use, useMemo, useState } from "react";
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

export default function Sucursal({ params }) {
  const { id } = use(params);
  const suc = useApi(`/offices/${id}`);
  const areas = useApi(`/offices/${id}/departments`); // supervisor y nº de empleados
  const todas = useApi("/departments"); // trae el tipo de cada área
  const puedeEscribir = usePuedeEscribir("sucursales"); // alta, edición y baja de áreas: solo CEO
  const [editando, setEditando] = useState(null); // null | {} | fila
  const [borrando, setBorrando] = useState(null);

  const tipoPorId = useMemo(
    () => Object.fromEntries((todas.data || []).map((a) => [a.id, a.tipo])),
    [todas.data]
  );
  const filas = (areas.data || []).map((a) => ({ ...a, tipo: tipoPorId[a.id] }));

  const recargar = () => {
    areas.reload();
    todas.reload();
  };

  return (
    <>
      <PageHead
        title={suc.data?.nombre || "Sucursal"}
        subtitle={suc.data?.ubicacion}
        crumb={<div className="crumb"><Link href="/sucursales">Sucursales</Link></div>}
      >
        <Link className="btn" href={`/movimientos?sucursal=${id}`}>Ver movimientos</Link>
        {puedeEscribir && (
          <button className="btn primary" onClick={() => setEditando({})}>Nueva área</button>
        )}
      </PageHead>

      {suc.error && <div className="alert error" role="alert">{suc.error.message}</div>}

      <h2 style={{ fontSize: 18, margin: "8px 0 10px" }}>Áreas</h2>
      <div className="card">
        <Estado
          loading={areas.loading}
          error={areas.error}
          onRetry={areas.reload}
          empty={!areas.loading && !areas.error && filas.length === 0}
          emptyTitle="Esta sucursal no tiene áreas"
          emptyText={puedeEscribir ? "Crea la primera con «Nueva área»." : "Todavía no se registran áreas en esta sucursal."}
        />
        {filas.length > 0 && (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Área</th><th>Tipo</th><th>Supervisor</th><th className="num">Empleados</th>
                  {puedeEscribir && <th />}
                </tr>
              </thead>
              <tbody>
                {filas.map((a) => (
                  <tr key={a.id}>
                    <td>{a.nombre}</td>
                    <td>{tipoDe(a.tipo)?.etiqueta ?? <span className="muted">—</span>}</td>
                    <td>{a.supervisor || <span className="muted">Sin supervisor</span>}</td>
                    <td className="num">{a.empleados}</td>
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
        sucursalId={id}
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

function FormArea({ abierto, fila, sucursalId, onClose, onSaved }) {
  const esNueva = !fila?.id;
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
        await api("/departments", { method: "POST", body: { id_sucursal: sucursalId, nombre: nombre.trim(), tipo } });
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
