# [US-11] Reservar un vehículo durante 10 minutos

Closes #16

Historia de la épica E2 (`docs/trabajo/historias-E2.md`, sección US-11). Change `openspec/changes/us-11-reservar/`. Contrato de la ruta en `docs/trabajo/contrato-us-11-reservar.md`. Reglas de E2 cubiertas: R2 y R6 (la R6 solo en la parte de la reserva de 10 minutos).

## Resumen
- `POST /api/vehiculos/:id/reservar` (`apps/api/src/routes/prestamos.ts`, montado en `apps/api/src/routes/index.ts`). Requiere la cabecera `X-Usuario-Id`; sin cuerpo.
- Dominio de reservas (`apps/api/src/domain/reservas.ts`): lista ordenada de validadores (`validadoresReservar`, por ahora solo R2: el vehículo debe estar `DISPONIBLE`) y `reservarVehiculo`, que lee, valida, inserta la reserva y pasa el vehículo a `RESERVADO` dentro de una única transacción de better-sqlite3.
- Reserva `ACTIVA` con `creadaEn` = `now()` (reloj inyectable) y `expiraEn` = `creadaEn` + 10 min, en ISO UTC.
- Respuestas:
  - 201: `{ vehiculo: { id, tipo, estacionId, estado: "RESERVADO", bateria }, reserva: { id, vehiculoId, usuarioId, creadaEn, expiraEn, estado: "ACTIVA" } }`.
  - 409 `VEHICULO_NO_DISPONIBLE`: el vehículo no está `DISPONIBLE`. No cambia el estado ni crea reserva.
  - 404 `NO_ENCONTRADO`: vehículo inexistente (el message incluye el id).
  - 422 `VALIDACION`: falta `X-Usuario-Id` (la ruta lo lanza porque el middleware no fija usuario).
- Sin migraciones, sin dependencias nuevas, sin cambios en endpoints existentes.

Fuera de alcance (US-12 a US-18): desbloquear, horario, usuario bloqueado, préstamo activo, batería mínima y caducidad por mantenimiento.

## Criterio -> test

Fichero de test: `apps/api/src/routes/prestamos.test.ts`. Criterios: `docs/trabajo/historias-E2.md`, US-11. Reloj de tests: 2026-12-01 09:10 Europe/Madrid.

| Criterio | Escenario | Test | Resultado |
|---|---|---|---|
| CA1 (cubre R2 y R6 de E2) | Reserva de un patinete disponible | `[US-11] CA1 Reserva de un patinete disponible: 201, vehículo RESERVADO y reserva ACTIVA 09:10-09:20` (`prestamos.test.ts:8`) | pasa: 201, P-002 RESERVADO, reserva ACTIVA de u1 con creadaEn 09:10 y expiraEn 09:20 (en respuesta y en BD) |
| Requisito «Duración 10 min» (spec) | expiraEn = creadaEn + 10 min | `[US-11] CA1 expiraEn = creadaEn + 10 min (09:10 -> 09:20) en la respuesta` (`prestamos.test.ts:23`) | pasa |
| CA2 (cubre R2 de E2) | Vehículo ya reservado por otro | `[US-11] CA2 Vehículo ya reservado por otro: 409 VEHICULO_NO_DISPONIBLE sin cambios` (`prestamos.test.ts:32`) | pasa: 409, sigue una sola reserva de u1 y P-002 RESERVADO |
| CA3 (cubre R2 de E2, PA-5) | Vehículo inexistente | `[US-11] CA3 Vehículo inexistente: 404 con { code, message } y sin reserva` (`prestamos.test.ts:46`) | pasa: 404 con `{ code, message }` y el message contiene B-999 |
| Extra del contrato | Sin cabecera X-Usuario-Id | `[US-11] Sin cabecera X-Usuario-Id: 422 VALIDACION y sin reserva` (`prestamos.test.ts:59`) | pasa: 422 VALIDACION, sin reserva |

Tests unitarios de la tarea 1.1: `apps/api/src/domain/reservas.test.ts` (4 tests; `VEHICULO_NO_DISPONIBLE` sale para RESERVADO, EN_USO y AVERIADO).

## Pruebas
- Tests en rojo en `60835ef` ("US-11: tests en rojo"): 5 fallan (404, endpoint inexistente). Detalle en `docs/trabajo/tests-us-11-reservar.md`.
- Implementación en `8c1c845`. Los tests de `prestamos.test.ts` no se modificaron tras `60835ef` (revisión: `git diff 60835ef HEAD -- apps/api/src/routes/prestamos.test.ts` vacío).
- `npm test` (raíz): apps/api 6 ficheros y 39 tests en verde, incluidos los 5 de US-11 (según la revisión). La web no tiene tests (`--passWithNoTests`, código 0).
- `npm run build`: OK según el informe del implementador (`docs/trabajo/impl-us-11-reservar.md`). El revisor no lo ejecutó por separado.
- Revisión independiente: APROBADO, sin hallazgos altos ni medios (`docs/trabajo/revision-us-11-reservar.md`).

## Hallazgos bajos del revisor (no bloquean)
1. Contrato y test de «usuario inexistente → 422 VALIDACION»: la ruta no lo trata, pero lo cubre el middleware `apps/api/src/http/usuario.ts:20-21`, ya probado en `http.test.ts:25`. Funciona, pero ningún test de US-11 ejercita ese caso del contrato.
2. `apps/api/src/domain/reservas.ts:27`: el id de reserva es `R-${COUNT+1}`. Si alguna vez se borran reservas, se pueden repetir ids y la clave primaria haría fallar el INSERT. Dentro de la transacción no hay condición de carrera.
3. `apps/api/src/domain/reservas.test.ts` se añadió en el commit de implementación y no en el de «tests en rojo». Es un fichero nuevo, no modifica ningún test previo y es un test unitario de la tarea 1.1.
4. El orden R1..R6 queda preparado en `validadoresReservar` con solo R2. Los validadores de US-13 a US-17 quedan fuera de alcance de esta historia, como corresponde.

## Pendientes y datos sin medir
- Coste de US-11 por separado: sin medir (ver `docs/evidencias/coste.md`).
- Número de vueltas y persona responsable: sin medir.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
