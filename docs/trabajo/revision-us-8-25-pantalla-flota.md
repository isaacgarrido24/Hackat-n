# Revisión 1 (commit 691c332)

VEREDICTO: APROBADO (con 1 hallazgo medio, SPEC-DESVIADA, para decidir en G3)

CRITERIOS:
- US-8 CA1 Listado con cifras y semáforo → `[US-8] CA1 ...` → ok
- US-8 CA2 Filtros Tipo y Batería ≥ → `[US-8] CA2 ...` → ok
- US-8 CA3 Batería baja visible y no reservable → `[US-8] CA3 ...` → ok
- US-8 CA4 Selector de usuario de demo (X-Usuario-Id = u2) → `[US-8] CA4 ...` → ok
- US-8 CA5 Accesibilidad mínima de los filtros (labels) → `[US-8] CA5 ...` → ok
- US-25 CA1 Botones sobre vehículo disponible → `[US-25] CA1 ...` → ok
- US-25 CA2 Mensaje BATERIA_INSUFICIENTE → `[US-25] CA2 ...` → ok
- US-25 CA3 Mensaje FUERA_DE_SERVICIO → `[US-25] CA3 ...` → ok
- US-25 CA4 Mensaje RESERVA_CADUCADA → `[US-25] CA4 ...` → ok

HALLAZGOS:
1. SPEC-DESVIADA, severidad media. En `apps/web/src/FichaVehiculo.tsx:16-17` y en las llamadas a `accion(...)` de las líneas 31-32, el éxito muestra un texto fijo («Reserva realizada: tienes 10 minutos.» / «Vehículo desbloqueado...»). El requisito «Ficha del vehículo con acciones» de `openspec/changes/us-8-25-pantalla-flota/specs/interfaz-flota/spec.md` exige mostrar «reserva hasta HH:MM o préstamo con su código». Ni `api.ts` ni la ficha leen `reserva.expiraEn` ni el código `BC-XXXX` de la respuesta. Ningún escenario ni test cubre el éxito, así que los tests siguen en verde. Hay que corregir el código o ajustar la spec.
2. Baja. El mapa de mensajes de `apps/web/src/mensajes.ts` cubre los códigos de E2 R1–R6 que usa la pantalla. Para un `code` desconocido cae al `message` de la API, como pide la spec. Sin problema.
3. Baja, informativa. El bump de `vitest` a ^5.1.2 en `apps/web/package.json` está aprobado por una persona. El diff de `package-lock.json` (−100 líneas) es compatible con una deduplicación. No he auditado cada línea del lock.

Comprobaciones sin hallazgo:
- Tests: `git diff --name-only 23c35ac..HEAD` no incluye `apps/web/test/` ni `vite.config.ts`. Solo cambian `src/`, `package.json`, el lock, `tasks.md` y `impl-*.md`.
- XSS: no hay `dangerouslySetInnerHTML`, `innerHTML` ni `eval` en `apps/web/src`. Todo se renderiza como texto de React.
- Seguridad de red: ids con `encodeURIComponent`, filtros con `URLSearchParams`. Sin secretos, sin dependencias nuevas salvo el cambio de versión de vitest, sin llamadas a IA.
- Cabeceras: `X-Usuario-Id` en todas las peticiones. La capa web no fija cabeceras de seguridad (no tiene servidor propio).
- Accesibilidad: selectores, input numérico y checkbox dentro de `<label>`; regiones con `aria-label`; errores con `role="alert"` y éxito con `role="status"`.
- Alcance: limitado a la pantalla de flota y lo necesario para ella.

EVIDENCIA:
- `npm test` (raíz): Test Files 28 passed, Tests 253 passed. Incluye la web con vitest 5.1.2 (9/9).
- `cd apps/web && npx vitest run`: v5.1.2, 1 fichero, 9 passed.
- `npm run build`: `tsc --noEmit && vite build` correcto (34 módulos, dist generado) y tsc de la api correcto.
- `git diff --stat 23c35ac..691c332`: 12 ficheros, ninguno en `apps/web/test/` ni en la config de test.
- `grep dangerouslySetInnerHTML|innerHTML|eval(` en `apps/web/src`: sin coincidencias.

# Revisión 2 (vuelta 1, commit e635521)

VEREDICTO: APROBADO

CRITERIOS: US-8 CA1–CA5 y US-25 CA1–CA4 → `[US-8] CAn` / `[US-25] CAn` en apps/web/test/App.test.tsx → ok (9/9).

HALLAZGOS:
1. Hallazgo 1 de la revisión 1 (SPEC-DESVIADA, medio): RESUELTO. `FichaVehiculo.tsx` genera «Reserva realizada: tienes hasta las HH:MM.» desde `reserva.expiraEn` (Intl.DateTimeFormat, Europe/Madrid, h23) y «Vehículo desbloqueado. Préstamo BC-XXXX. ¡Buen viaje!» desde `prestamo.codigo`; `api.ts` tipa `RespuestaAccion` con los nombres de los contratos de US-11 y US-12. Fallback «Operación realizada.».
2. Baja, informativa: ningún test ejercita el mensaje de éxito (no hay escenario de éxito en la spec); verificado por lectura y tsc. No bloquea.
3. Alcance: desde la revisión 1 solo cambian `FichaVehiculo.tsx` y `api.ts`. Sin dependencias nuevas, secretos, llamadas a IA ni HTML inyectado.

EVIDENCIA:
- `git log -1 -- apps/web/src/FichaVehiculo.tsx` → e635521.
- `git diff a56e691..HEAD -- apps/web/src`: solo `FichaVehiculo.tsx` y `api.ts`.
- `git diff --name-only 23c35ac..HEAD -- apps/web/test/App.test.tsx`: sin salida.
- `cd apps/web && npx vitest run test/App.test.tsx`: vitest v5.1.2, 9 passed.
- `cd apps/web && npm run build`: build correcto (34 módulos).
