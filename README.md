# Panel de servicio (front)

Front en **Next.js (App Router, JavaScript)** para el backend `backend_bdn`.
No modifica el backend ni la base de datos: se adapta a las rutas y respuestas que ya existen.

## Cómo correrlo

```bash
npm install
cp .env.example .env.local     # ajusta BACKEND_URL si el backend no está en 127.0.0.1:3000
npm run dev                    # http://localhost:3001
```

El backend usa por defecto el puerto 3000, así que el front corre en el **3001**.

El navegador llama a `/api/...` en Next y Next reenvía al backend (`next.config.mjs`).
Por eso **no hace falta CORS** en el backend.

## Pantallas

| Ruta | Qué hace | Endpoints |
|---|---|---|
| `/login` | Inicio de sesión | `POST /auth/login` |
| `/inicio` | Accesos a las secciones | — |
| `/ventas`, `/ventas/[id]` | Lista con filtro por estado y detalle con renglones | `GET /sales`, `/sales/{id}`, `/details/{id}` |
| `/clientes` | Alta, edición y baja | `/clients` |
| `/servicios` | Alta, edición y baja | `/services` |
| `/paquetes` | Alta, edición, baja y ver sus servicios | `/packs`, `GET /services/{paqueteId}` |
| `/sucursales`, `/sucursales/[id]` | Alta, edición, baja y áreas de cada sucursal | `/offices`, `GET /departments/{id}` |
| `/empleados` | Alta, edición y baja | `/employees` |
| `/movimientos` | Gastos e ingresos por sucursal | `GET /movements/{sucursalId}` |

## Estructura

```
app/login            pantalla de login
app/(panel)/...      pantallas protegidas (layout con menú y guardia de sesión)
components/          CrudPage (lista + formulario), Modal, helpers de UI
lib/api.js           fetch con token y manejo de errores
lib/auth.js          sesión: login, logout, cierre automático al vencer el token
lib/modulos.js       secciones del menú (aquí se filtrará por rol)
```

## Límites del backend actual (el front los respeta)

- **El login solo devuelve el token** y el token solo trae `sub` y `exp`; no hay `GET /me`.
  El front no sabe el rol del usuario, así que el menú muestra todas las secciones y cada
  pantalla avisa «Sin acceso a esta sección» si el servidor responde 403.
- **El token dura 15 minutos.** Al vencer, el front vuelve al login con un aviso.
- **No hay endpoints para crear ventas ni sus renglones**, ni para cambiar su estado: Ventas es de consulta.
- **Editar un empleado exige reenviar la contraseña**, porque el backend la vuelve a guardar en cada `PATCH`.
- **Los `DELETE` de usuarios pueden responder 403**: la base de datos no concede borrado. El front muestra el mensaje del servidor.
- Los nombres de rol que acepta el backend para empleados son `Ceo`, `Gerente`, `Supervisor` y `Empleado`.
  Gerente pide sucursal; Supervisor y Empleado piden área.
- El backend, tal como viene en el zip, **no compila** (las rutas `get_many` de oficinas, paquetes, ventas y servicios
  no coinciden con el trait `Get`) y consulta vistas que no existen (`v_sucursal_area`, `v_area_empleado`).
  El front se probó contra una API simulada con las mismas rutas y formas JSON.
