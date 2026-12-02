"use client";

import { useEffect, useRef } from "react";

/** Diálogo nativo <dialog>: maneja foco y Escape por sí solo. */
export default function Modal({ open, title, onClose, children }) {
  const ref = useRef(null);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  return (
    <dialog ref={ref} onClose={onClose} onClick={(e) => e.target === ref.current && onClose()}>
      {open && (
        <>
          <div className="dlg-head">
            <h2>{title}</h2>
            <button className="btn ghost small" type="button" onClick={onClose} aria-label="Cerrar">
              Cerrar
            </button>
          </div>
          <div className="dlg-body">{children}</div>
        </>
      )}
    </dialog>
  );
}
