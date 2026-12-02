# Base común: andamiaje, esquema E0-E4, semilla y reloj inyectable

Change `openspec/changes/base-comun`. Es el andamiaje común que se construye una vez, sin historia de usuario ni issue, por eso este PR no lleva `Closes`.

## Qué incluye
- Monorepo npm workspaces: API (Express, zod, better-sqlite3, TypeScript estricto, Vitest) y web (Vite React TS mínimo).
- `createApp({ db, now })` con reloj inyectable; ningún `new Date()` fuera de `server.ts` (producción) y `clock.ts` (reloj de tests, la revisión lo marca como hallazgo bajo, sin corrección).
- Cabecera `X-Usuario-Id` (u1…u5) y formato de errores `{ code, message }` (422, 409, 404).
- Esquema SQLite con las 7 tablas de E0–E4, importes en céntimos enteros, `importe_cent`, `recargo_cent` y `bono_aplicado`.
- Semilla repetible con los datos de E0–E4 (`npm run seed`).
- Estados del vehículo en un único módulo.

## Criterio -> test

Ficheros de test: `apps/api/src/domain/dominio.test.ts`, `apps/api/src/db/db.test.ts`, `apps/api/src/http/http.test.ts`.

| Requisito | Escenario | Test o comprobación | Dónde |
|---|---|---|---|
| Arranque y scripts de raíz | Instalación y build | Sin test automatizado. Comprobado a mano: `npm install` y `npm run build` con código 0 | revisión |
| Arranque y scripts de raíz | Puertos de desarrollo | Sin test automatizado. Comprobado a mano: `npm run dev`, API en 3001, web en 5173, proxy `/api` | revisión |
| Factoría con reloj inyectable | Reloj por defecto en tests | `reloj` › "por defecto es 2026-12-01 09:10 Europe/Madrid" | dominio.test.ts |
| Factoría con reloj inyectable | Reloj controlable | `reloj` › "se puede fijar a otra hora"; `plataforma base HTTP` › "makeTestApp acepta un reloj propio" (solo comprueba que acepta el reloj) | dominio.test.ts, http.test.ts |
| Usuario de demo por cabecera | Usuario válido | `plataforma base HTTP` › "usuario válido: u1 llega al router"; "el middleware fija req.usuario con id y rol" | http.test.ts |
| Usuario de demo por cabecera | Usuario inexistente | `plataforma base HTTP` › "u99 -> 422 VALIDACION" | http.test.ts |
| Formato de errores | Ruta inexistente | `plataforma base HTTP` › "ruta inexistente bajo /api -> 404 { code, message }" | http.test.ts |
| Formato de errores | Error de dominio | `plataforma base HTTP` › "DomainError ROL_NO_AUTORIZADO -> 409"; `statusFor` (422, 404, 409) | http.test.ts, dominio.test.ts |
| Reglas como lista ordenada | Primer error según el orden | `runRules` › "devuelve el error del primer validador que falla" | dominio.test.ts |
| Reglas como lista ordenada | Funciones puras con reloj como parámetro | `runRules` › "pasa el reloj a los validadores" | dominio.test.ts |
| Tablas de E0 a E4 | Creación del esquema | `esquema` › "crea las siete tablas en :memory: con claves foráneas" | db.test.ts |
| Tablas de E0 a E4 | Base en memoria para tests | Mismo test (`:memory:`) | db.test.ts |
| Tablas de E0 a E4 | Fichero `apps/api/data/bicicampus.db` ignorado por git | Sin test automatizado. Comprobado en la revisión (`.gitignore`) | revisión |
| Estados del vehículo | Una sola fuente | `estados del vehículo` › "son los cuatro de E1" (valores). La unicidad del módulo se comprobó por inspección | dominio.test.ts, revisión |
| Usuarios y bonos semilla | Usuarios | `seed` › "usuarios y bonos" | db.test.ts |
| Estaciones y flota semilla | Totales | `seed` › "estaciones y flota" | db.test.ts |
| Estaciones y flota semilla | Baterías | `seed` › "baterías" | db.test.ts |
| Préstamos excedidos de u3 | Excesos | `seed` › "préstamos excedidos de u3" | db.test.ts |
| Incidencia semilla | Incidencia de B-060 | `seed` › "incidencia de B-060" | db.test.ts |
| Seed repetible | Doble ejecución | `seed` › "es idempotente"; además `npm run seed` ejecutado dos veces con la misma salida (revisión) | db.test.ts, revisión |

`trazabilidad-auto.md` no cuenta estos criterios: no hay historia con identificadores `CAn` (salida del script: `0/0 criterios con test`).

## Evidencias de la revisión
- `npm install`: sin errores (aviso de `npm audit`, habitual en dependencias de desarrollo).
- `npm run build`: `tsc --noEmit` en la API y build de Vite en la web, código 0.
- `npm test`: 27 tests de API pasados (dominio 14, db 7, http 6). La web no tiene tests y sale con código 0.
- `npm run seed` dos veces: `usuarios=5 estaciones=9 vehiculos=80 reservas=0 prestamos=2 bonos=2 incidencias=1`.
- `npm run dev`: API con u99 → 422; ruta inexistente → 404 `NO_ENCONTRADO`; proxy de la web en 5173 devuelve el 404 de la API.

Fuente: `docs/trabajo/revision-base-comun.md`, veredicto APROBADO. G2 aprobado el 2026-12-02 (`docs/trabajo/g2-base-comun.ok`).

## Desviaciones aceptadas en la revisión
- `scripts/dev.mjs` arranca API y web en paralelo para el script `dev` de raíz.
- `server.ts` ejecuta el seed si la base está vacía (solo en producción).
- Sin cabecera `X-Usuario-Id`, la petición pasa sin usuario; las rutas de negocio tendrán que exigirlo.
- El 404 de ruta inexistente usa el código `NO_ENCONTRADO`.

## Puntos abiertos para la puerta humana
- `.claude/memory/decisiones.md` marca "Base común" como CONFIRMADA el 2026-12-02 por PC1. Hay que confirmar que esa confirmación es real.
- Supuestos de u3 en `seed.ts` (09:00–14:00 Madrid, B-001, ST-01, `importe_cent` 600, `recargo_cent` 500) no los fijan las épicas. Están en `design.md`. Pendiente de confirmación en G2/G3.
- La web no tiene tests (`npm test` sale con 0 sin ficheros).

🤖 Generated with [Claude Code](https://claude.com/claude-code)
