"use client";

import { useMemo, useState } from "react";
import { api } from "@/lib/api";
import { useApi } from "@/lib/useApi";
import Modal from "@/components/Modal";
import { Estado, Field, PageHead } from "@/components/ui";
import { usePuedeEscribir } from "@/lib/permisos";

/**
 * Pantalla de lista + alta/edición/baja para un recurso REST.
 *
 *  path         ruta del backend, p. ej. "/services"
 *  columns      [{ label, render(row), num }]
 *  fields       [{ name, label, type, required, maxLength, pattern, hint }]
 *  singular     "servicio"  (para los textos)
 *  rowActions   (row) => nodo extra en la columna de acciones
 *  puedeCrear / puedeEditar / puedeBorrar  para apagar acciones que el backend no tiene
 */
export default function CrudPage({
  title,
  subtitle,
  path,
  singular,
  genero = "o",
  columns,
  fields,
  rowActions,
  recurso, // clave en lib/permisos.js: decide si se ven Nuevo / Editar / Eliminar
  puedeCrear: crearProp = true,
  puedeEditar: editarProp = true,
  puedeBorrar: borrarProp = true,
  buscarPor,
  vacio,
}) {
  const escribir = usePuedeEscribir(recurso);
  const puedeCrear = crearProp && escribir;
  const puedeEditar = editarProp && escribir;
  const puedeBorrar = borrarProp && escribir;
  const { data, error, loading, reload } = useApi(path);
  const [editando, setEditando] = useState(null); // null | {} (nuevo) | fila
  const [borrando, setBorrando] = useState(null);
  const [q, setQ] = useState("");

  const filas = useMemo(() => {
    const todas = data || [];
    if (!q.trim() || !buscarPor) return todas;
    const t = q.trim().toLowerCase();
    return todas.filter((r) => buscarPor.some((k) => String(r[k] ?? "").toLowerCase().includes(t)));
  }, [data, q, buscarPor]);

  const nuevo = genero === "a" ? "Nueva" : "Nuevo";

  return (
    <>
      <PageHead title={title} subtitle={subtitle}>
        {puedeCrear && (
          <button className="btn primary" onClick={() => setEditando({})}>
            {nuevo} {singular}
          </button>
        )}
      </PageHead>

      {buscarPor && (data || []).length > 0 && (
        <div className="toolbar">
          <input
            className="input"
            type="search"
            placeholder="Buscar"
            aria-label="Buscar"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </div>
      )}

      <div className="card">
        <Estado
          loading={loading}
          error={error}
          onRetry={reload}
          empty={!loading && !error && filas.length === 0}
          emptyTitle={q ? "Sin resultados" : vacio?.titulo || `Aún no hay ${singular}s`}
          emptyText={q ? "Prueba con otra búsqueda." : vacio?.texto || ""}
        />
        {!loading && !error && filas.length > 0 && (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  {columns.map((c) => (
                    <th key={c.label} className={c.num ? "num" : undefined}>{c.label}</th>
                  ))}
                  {(puedeEditar || puedeBorrar || rowActions) && <th />}
                </tr>
              </thead>
              <tbody>
                {filas.map((r) => (
                  <tr key={r.id}>
                    {columns.map((c) => (
                      <td key={c.label} className={c.num ? "num" : undefined}>{c.render(r)}</td>
                    ))}
                    {(puedeEditar || puedeBorrar || rowActions) && (
                      <td className="actions">
                        {rowActions?.(r)}
                        {puedeEditar && (
                          <button className="btn small" onClick={() => setEditando(r)}>Editar</button>
                        )}
                        {puedeBorrar && (
                          <button className="btn small danger" onClick={() => setBorrando(r)}>Eliminar</button>
                        )}
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <FormModal
        key={editando?.id || (editando ? "nuevo" : "cerrado")}
        abierto={editando !== null}
        fila={editando}
        fields={fields}
        singular={singular}
        path={path}
        onClose={() => setEditando(null)}
        onSaved={() => {
          setEditando(null);
          reload();
        }}
      />

      <ConfirmarBorrado
        fila={borrando}
        singular={singular}
        path={path}
        onClose={() => setBorrando(null)}
        onDeleted={() => {
          setBorrando(null);
          reload();
        }}
      />
    </>
  );
}

function FormModal({ abierto, fila, fields, singular, path, onClose, onSaved }) {
  const esNuevo = !fila?.id;
  const [valores, setValores] = useState(() =>
    Object.fromEntries(fields.map((f) => [f.name, fila?.[f.name] ?? ""]))
  );
  const [error, setError] = useState(null);
  const [guardando, setGuardando] = useState(false);

  async function enviar(e) {
    e.preventDefault();
    setError(null);
    setGuardando(true);
    try {
      const body = Object.fromEntries(
        fields.map((f) => [f.name, f.type === "number" ? Number(valores[f.name]) : valores[f.name]])
      );
      await api(esNuevo ? path : `${path}/${fila.id}`, {
        method: esNuevo ? "POST" : "PATCH",
        body,
      });
      onSaved();
    } catch (err) {
      setError(err.message);
    } finally {
      setGuardando(false);
    }
  }

  return (
    <Modal open={abierto} title={esNuevo ? `Nuevo ${singular}` : `Editar ${singular}`} onClose={onClose}>
      <form onSubmit={enviar}>
        {error && <div className="alert error" role="alert">{error}</div>}
        {fields.map((f) => (
          <Field key={f.name} label={f.label} hint={f.hint}>
            {(id) =>
              f.type === "textarea" ? (
                <textarea
                  id={id}
                  className="input"
                  rows={3}
                  required={f.required !== false}
                  maxLength={f.maxLength}
                  value={valores[f.name]}
                  onChange={(e) => setValores({ ...valores, [f.name]: e.target.value })}
                />
              ) : (
                <input
                  id={id}
                  className="input"
                  type={f.type || "text"}
                  required={f.required !== false}
                  maxLength={f.maxLength}
                  pattern={f.pattern}
                  title={f.title}
                  min={f.type === "number" ? "0.01" : undefined}
                  step={f.type === "number" ? "0.01" : undefined}
                  inputMode={f.inputMode}
                  value={valores[f.name]}
                  onChange={(e) => setValores({ ...valores, [f.name]: e.target.value })}
                />
              )
            }
          </Field>
        ))}
        <div className="dlg-foot">
          <button type="button" className="btn" onClick={onClose}>Cancelar</button>
          <button type="submit" className="btn primary" disabled={guardando}>
            {guardando ? "Guardando…" : "Guardar"}
          </button>
        </div>
      </form>
    </Modal>
  );
}

function ConfirmarBorrado({ fila, singular, path, onClose, onDeleted }) {
  const [error, setError] = useState(null);
  const [trabajando, setTrabajando] = useState(false);

  async function borrar() {
    setError(null);
    setTrabajando(true);
    try {
      await api(`${path}/${fila.id}`, { method: "DELETE" });
      onDeleted();
    } catch (err) {
      setError(err.message);
    } finally {
      setTrabajando(false);
    }
  }

  return (
    <Modal open={Boolean(fila)} title={`Eliminar ${singular}`} onClose={() => { setError(null); onClose(); }}>
      {error && <div className="alert error" role="alert">{error}</div>}
      <p>
        Se eliminará <strong>{fila?.nombre}</strong>. Esta acción no se puede deshacer.
      </p>
      <div className="dlg-foot" style={{ marginTop: 18 }}>
        <button className="btn" onClick={() => { setError(null); onClose(); }}>Cancelar</button>
        <button className="btn danger" onClick={borrar} disabled={trabajando}>
          {trabajando ? "Eliminando…" : "Eliminar"}
        </button>
      </div>
    </Modal>
  );
}
