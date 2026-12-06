"use client";

import { useId } from "react";

export function PageHead({ title, subtitle, children, crumb }) {
  return (
    <>
      {crumb}
      <div className="page-head">
        <div>
          <h1>{title}</h1>
          {subtitle && <p>{subtitle}</p>}
        </div>
        {children && <div>{children}</div>}
      </div>
    </>
  );
}

/** Cargando / error / vacío. Devuelve null cuando hay datos que mostrar. */
export function Estado({ loading, error, empty, emptyTitle, emptyText, onRetry }) {
  if (loading) return <div className="state" role="status">Cargando…</div>;
  if (error) {
    return (
      <div className="state" role="alert">
        <strong>{error.status === 403 ? "Sin acceso a esta sección" : "No se pudo cargar"}</strong>
        {error.message}
        {onRetry && error.status !== 403 && (
          <div style={{ marginTop: 12 }}>
            <button className="btn small" onClick={onRetry}>Reintentar</button>
          </div>
        )}
      </div>
    );
  }
  if (empty) {
    return (
      <div className="state">
        <strong>{emptyTitle}</strong>
        {emptyText}
      </div>
    );
  }
  return null;
}

export function Pill({ valor }) {
  if (!valor) return <span className="muted">—</span>;
  const t = String(valor);
  return <span className={`estado ${t.toLowerCase()}`}>{t.charAt(0).toUpperCase() + t.slice(1).toLowerCase()}</span>;
}

export function Field({ label, hint, children }) {
  const id = useId();
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      {typeof children === "function" ? children(id) : children}
      {hint && <span className="hint">{hint}</span>}
    </div>
  );
}
