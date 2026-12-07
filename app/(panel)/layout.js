"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth";
import { MODULOS } from "@/lib/modulos";
import { PermisosProvider, usePermisos } from "@/lib/permisos";
import CambiarContrasena from "@/components/CambiarContrasena";

export default function PanelLayout({ children }) {
  return (
    <PermisosProvider>
      <Panel>{children}</Panel>
    </PermisosProvider>
  );
}

function Panel({ children }) {
  const { token, listo, expirada, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const permisos = usePermisos();
  const [cambiandoClave, setCambiandoClave] = useState(false);
  const visibles = MODULOS.filter((m) => !permisos || permisos.leer[m.recurso]);

  useEffect(() => {
    if (listo && !token) router.replace(expirada ? "/login?expirada=1" : "/login");
  }, [listo, token, expirada, router]);

  if (!listo || !token) return null;

  return (
    <div className="shell">
      <aside className="side">
        <div className="brand">
          Panel de servicio
          <small>Personal</small>
        </div>
        <nav className="nav" aria-label="Secciones">
          <Link href="/inicio" aria-current={pathname === "/inicio" ? "page" : undefined}>Inicio</Link>
          {visibles.map((m) => (
            <Link
              key={m.href}
              href={m.href}
              aria-current={pathname === m.href || pathname.startsWith(m.href + "/") ? "page" : undefined}
            >
              {m.nombre}
            </Link>
          ))}
        </nav>
        <div className="logout">
          <button className="btn" onClick={() => setCambiandoClave(true)}>Cambiar contraseña</button>
          <button className="btn" onClick={() => logout()}>Cerrar sesión</button>
        </div>
      </aside>
      <main className="main">{children}</main>
      <CambiarContrasena abierto={cambiandoClave} onClose={() => setCambiandoClave(false)} />
    </div>
  );
}
