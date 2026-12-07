"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";

/**
 * El backend no tiene /me y el JWT solo trae `sub`, así que el front no conoce el rol.
 * Lo deducimos preguntando por un id que no existe: si el rol no tiene permiso el back
 * responde 403 antes de buscar nada; si lo tiene, responde 404 (o 200 en los filtros).
 * Es solo para mostrar u ocultar botones: el back sigue validando cada petición.
 */
const NIL = "00000000-0000-0000-0000-000000000000";

async function permitido(path) {
  try {
    await api(path);
    return true;
  } catch (e) {
    return e.status !== 403; // 404 = tiene permiso pero la fila no existe
  }
}

// Quién puede leer cada cosa en el back: RRHH/CEO empleados; Ventas/CEO clientes;
// Gerente/RRHH/CEO sucursales; Ventas/Gerente/CEO ventas; Contaduría/Gerente/CEO movimientos.
function calcular([emp, cli, ven, suc, mov]) {
  const ceo = emp && cli; // solo el CEO lee empleados y clientes a la vez
  return {
    leer: {
      ventas: ven,
      clientes: cli,
      servicios: cli, // Ventas y CEO
      paquetes: cli, // Ventas y CEO
      sucursales: suc,
      empleados: emp,
      movimientos: mov,
      areas: true, // GET /departments responde a cualquier sesión
    },
    escribir: {
      clientes: cli,
      servicios: cli,
      paquetes: cli,
      empleados: emp, // RRHH y CEO
      sucursales: ceo, // solo el CEO crea, edita y borra sucursales
      areas: ceo, // solo el CEO crea, edita y borra áreas
      movimientos: mov && (!suc || ceo), // Contaduría y CEO (el gerente solo lee)
    },
  };
}

const Ctx = createContext(null);

export function PermisosProvider({ children }) {
  const { token } = useAuth();
  const [permisos, setPermisos] = useState(null); // null = todavía calculando

  useEffect(() => {
    if (!token) {
      setPermisos(null);
      return;
    }
    let cancelado = false;
    Promise.all([
      permitido(`/employees/${NIL}`),
      permitido(`/clients/${NIL}`),
      permitido(`/sales/${NIL}`),
      permitido(`/offices/${NIL}`),
      permitido(`/movements/office/${NIL}`),
    ]).then((r) => {
      if (!cancelado) setPermisos(calcular(r));
    });
    return () => {
      cancelado = true;
    };
  }, [token]);

  return <Ctx.Provider value={permisos}>{children}</Ctx.Provider>;
}

/** Devuelve { leer, escribir } o null mientras se calcula. */
export function usePermisos() {
  return useContext(Ctx);
}

/** ¿Puede el usuario crear/editar/borrar este recurso? (false mientras se calcula) */
export function usePuedeEscribir(recurso) {
  const p = usePermisos();
  return p ? Boolean(p.escribir[recurso]) : false;
}
