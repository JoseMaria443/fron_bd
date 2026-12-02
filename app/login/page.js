"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/lib/auth";

export default function LoginPage() {
  return (
    <Suspense>
      <Login />
    </Suspense>
  );
}

function Login() {
  const { login, token, listo } = useAuth();
  const router = useRouter();
  const expirada = useSearchParams().get("expirada");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);
  const [enviando, setEnviando] = useState(false);

  useEffect(() => {
    if (listo && token) router.replace("/inicio");
  }, [listo, token, router]);

  async function enviar(e) {
    e.preventDefault();
    setError(null);
    setEnviando(true);
    try {
      await login(email.trim(), password);
      router.replace("/inicio");
    } catch (err) {
      setError(err.message);
      setEnviando(false);
    }
  }

  return (
    <main className="login-wrap">
      <div className="ticket">
        <div className="ticket-stub">
          <h1>Panel de servicio</h1>
          <p>Ventas, clientes, catálogo, sucursales y personal en un solo lugar.</p>
        </div>

        <form className="ticket-form" onSubmit={enviar}>
          <h2>Iniciar sesión</h2>
          <p className="sub">Acceso solo para personal de la empresa.</p>

          {expirada && !error && (
            <div className="alert info" role="status">Tu sesión terminó. Vuelve a entrar.</div>
          )}
          {error && <div className="alert error" role="alert">{error}</div>}

          <div className="field">
            <label htmlFor="email">Correo</label>
            <input
              id="email"
              className="input"
              type="email"
              autoComplete="username"
              required
              autoFocus
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div className="field">
            <label htmlFor="password">Contraseña</label>
            <input
              id="password"
              className="input"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          <button className="btn primary" type="submit" disabled={enviando} style={{ width: "100%", justifyContent: "center" }}>
            {enviando ? "Entrando…" : "Entrar"}
          </button>
        </form>
      </div>
    </main>
  );
}
