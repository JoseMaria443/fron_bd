const TOKEN_KEY = "bdn_token";

export function getToken() {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setToken(token) {
  try {
    localStorage.setItem(TOKEN_KEY, token);
  } catch {}
}

export function clearToken() {
  try {
    localStorage.removeItem(TOKEN_KEY);
  } catch {}
}

export class ApiError extends Error {
  constructor(status, message, deBackend = true) {
    super(message);
    this.status = status;
    // false cuando la respuesta no es el JSON del backend (p. ej. la página 404 de Vercel).
    this.deBackend = deBackend;
  }
}

const MENSAJES = {
  400: "Datos inválidos. Revisa el formulario.",
  403: "Tu usuario no tiene permiso para esto.",
  404: "No se encontró lo que buscas.",
  409: "Ya existe un registro con esos datos.",
  422: "Hay datos inválidos. Revisa el formulario.",
  503: "El servidor no responde. Intenta de nuevo en un momento.",
};

/** Llama al backend a través del proxy de Next (/api -> backend). */
export async function api(path, { method = "GET", body } = {}) {
  const token = getToken();
  let res;
  try {
    res = await fetch(`/api${path}`, {
      method,
      headers: {
        ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(0, "No se pudo conectar con el servidor.");
  }

  if (res.status === 204) return null;

  let data = null;
  try {
    data = await res.json();
  } catch {}

  if (!res.ok) {
    // Token vencido o inválido: volver al login (el login mismo no cuenta).
    if (res.status === 401 && path !== "/auth/login") {
      clearToken();
      window.location.assign("/login?expirada=1");
    }
    const deBackend = data !== null;
    let mensaje = data?.error || MENSAJES[res.status] || "Ocurrió un error inesperado.";
    if (method === "DELETE" && (res.status === 409 || res.status === 422)) {
      mensaje = "No se puede eliminar: tiene registros relacionados.";
    }
    throw new ApiError(res.status, mensaje, deBackend);
  }
  return data;
}
