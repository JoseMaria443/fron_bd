"use client";

import { useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth";
import { MODULOS } from "@/lib/modulos";

export default function PanelLayout({ children }) {
  const { token, listo, expirada, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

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
          {MODULOS.map((m) => (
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
          <button className="btn" onClick={() => logout()}>Cerrar sesión</button>
        </div>
      </aside>
      <main className="main">{children}</main>
    </div>
  );
}
