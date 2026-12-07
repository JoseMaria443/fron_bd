"use client";

import { useState } from "react";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import Modal from "@/components/Modal";
import { Field } from "@/components/ui";

/** PATCH /employees/{mi id}/password con { old, new }. Solo se puede cambiar la propia. */
export default function CambiarContrasena({ abierto, onClose }) {
  const { userId } = useAuth();
  const [v, setV] = useState({ actual: "", nueva: "", repetir: "" });
  const [error, setError] = useState(null);
  const [listo, setListo] = useState(false);
  const [guardando, setGuardando] = useState(false);

  function cerrar() {
    setV({ actual: "", nueva: "", repetir: "" });
    setError(null);
    setListo(false);
    onClose();
  }

  async function enviar(e) {
    e.preventDefault();
    setError(null);
    if (v.nueva.length < 8 || v.nueva.length > 128) return setError("La nueva contraseña debe tener entre 8 y 128 caracteres.");
    if (v.nueva === v.actual) return setError("La nueva contraseña debe ser distinta de la actual.");
    if (v.nueva !== v.repetir) return setError("Las contraseñas nuevas no coinciden.");
    setGuardando(true);
    try {
      await api(`/employees/${userId}/password`, { method: "PATCH", body: { old: v.actual, new: v.nueva } });
      setListo(true);
    } catch (err) {
      // El back responde 403 cuando la contraseña actual no coincide.
      setError(err.status === 403 ? "La contraseña actual no es correcta." : err.message);
    } finally {
      setGuardando(false);
    }
  }

  const set = (k) => (e) => setV({ ...v, [k]: e.target.value });

  return (
    <Modal open={abierto} title="Cambiar mi contraseña" onClose={cerrar}>
      {listo ? (
        <>
          <div className="alert info" role="status">Contraseña actualizada. Úsala la próxima vez que inicies sesión.</div>
          <div className="dlg-foot"><button className="btn primary" onClick={cerrar}>Listo</button></div>
        </>
      ) : (
        <form onSubmit={enviar}>
          {error && <div className="alert error" role="alert">{error}</div>}
          <Field label="Contraseña actual">
            {(id) => <input id={id} className="input" type="password" required autoComplete="current-password" value={v.actual} onChange={set("actual")} />}
          </Field>
          <Field label="Contraseña nueva" hint="Entre 8 y 128 caracteres.">
            {(id) => <input id={id} className="input" type="password" required minLength={8} maxLength={128} autoComplete="new-password" value={v.nueva} onChange={set("nueva")} />}
          </Field>
          <Field label="Repite la contraseña nueva">
            {(id) => <input id={id} className="input" type="password" required minLength={8} maxLength={128} autoComplete="new-password" value={v.repetir} onChange={set("repetir")} />}
          </Field>
          <div className="dlg-foot">
            <button type="button" className="btn" onClick={cerrar}>Cancelar</button>
            <button type="submit" className="btn primary" disabled={guardando}>{guardando ? "Guardando…" : "Cambiar contraseña"}</button>
          </div>
        </form>
      )}
    </Modal>
  );
}
