"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { ApiError, api, clearToken, getToken, setToken } from "@/lib/api";

const AuthContext = createContext(null);

// SOLO desarrollo: NEXT_PUBLIC_SALTAR_LOGIN=true entra sin pedir credenciales.
// En producción (next build / next start) se ignora.
const SALTAR_LOGIN =
  process.env.NEXT_PUBLIC_SALTAR_LOGIN === "true" && process.env.NODE_ENV !== "production";

/** Token sin firma, válido 8 h. Solo lo acepta la API simulada (mock-api). */
function tokenDeDesarrollo() {
  const b64 = (o) => btoa(JSON.stringify(o)).replace(/=/g, "").replace(/\+/g, "-").replace(/\//g, "_");
  const exp = Math.floor(Date.now() / 1000) + 8 * 3600;
  return `${b64({ alg: "none", typ: "JWT" })}.${b64({ sub: "c1", exp })}.dev`;
}

/** El JWT solo trae `sub` y `exp`; leemos `exp` para cerrar la sesión a tiempo. */
function expDe(token) {
  try {
    const payload = JSON.parse(atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")));
    return typeof payload.exp === "number" ? payload.exp * 1000 : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [token, setTokenState] = useState(null);
  const [listo, setListo] = useState(false);

  useEffect(() => {
    let t = getToken();
    if (!t && SALTAR_LOGIN) {
      t = tokenDeDesarrollo();
      setToken(t);
    }
    const exp = t ? expDe(t) : null;
    if (t && (!exp || exp > Date.now())) setTokenState(t);
    else clearToken();
    setListo(true);
  }, []);

  const [expirada, setExpirada] = useState(false);

  // No navega: el layout del panel ve que ya no hay token y manda al login.
  const logout = useCallback((porExpirar = false) => {
    clearToken();
    setExpirada(porExpirar);
    setTokenState(null);
  }, []);

  // Cierra la sesión cuando el token vence.
  useEffect(() => {
    if (!token) return;
    const exp = expDe(token);
    if (!exp) return;
    const ms = exp - Date.now();
    if (ms <= 0) return logout(true);
    const id = setTimeout(() => logout(true), Math.min(ms, 2 ** 31 - 1));
    return () => clearTimeout(id);
  }, [token, logout]);

  const login = useCallback(async (email, password) => {
    try {
      const res = await api("/auth/login", { method: "POST", body: { email, password } });
      setToken(res.access_token);
      setExpirada(false);
      setTokenState(res.access_token);
    } catch (e) {
      // Un 404 que no trae el JSON del backend no es "credenciales malas": la
      // petición no llegó al backend (BACKEND_URL mal puesto o sin redeploy).
      if (e instanceof ApiError && e.status === 404 && !e.deBackend) {
        throw new ApiError(
          404,
          "No se pudo llegar al backend (404). Revisa BACKEND_URL en el servidor y vuelve a desplegar.",
          false
        );
      }
      // El backend responde 403 (o 404 si el correo no existe) ante credenciales malas.
      if (e instanceof ApiError && (e.status === 403 || e.status === 404)) {
        throw new ApiError(e.status, "Correo o contraseña incorrectos.");
      }
      throw e;
    }
  }, []);

  return (
    <AuthContext.Provider value={{ token, listo, expirada, login, logout }}>{children}</AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
