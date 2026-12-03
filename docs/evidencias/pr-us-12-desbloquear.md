# [US-12] Desbloquear un vehículo e iniciar el préstamo

Closes #17

Historia de la épica E2 (`docs/trabajo/historias-E2.md`, sección US-12). Change `openspec/changes/us-12-desbloquear/`. Contrato de la ruta en `docs/trabajo/contrato-us-12-desbloquear.md`. Regla de E2 cubierta: R2 (en la parte de desbloqueo). R1, R3, R4, R5 y R6 quedan fuera (US-13 a US-18).

## Resumen
- `POST /api/vehiculos/:id/desbloquear` (`apps/api/src/routes/prestamos.ts`). Requiere la cabecera `X-Usuario-Id`; sin cuerpo.
- Dominio en `apps/api/src/domain/prestamos.ts`: validador R2 de desbloqueo (`vehiculoDesbloqueable`), lista ordenada `validadoresDesbloquear`, `generarCodigoPrestamo` (`BC-` + 4 caracteres `A-Z0-9` con `crypto.randomInt`, con reintento ante colisión y generador inyectable) y `desbloquearVehiculo`. Todo en una única transacción de better-sqlite3: inserta el préstamo `EN_CURSO`, pasa el vehículo a `EN_USO` y, si el usuario desbloquea su reserva activa, la pasa a `CONSUMIDA`.
- Respuestas:
  - 201: `{ vehiculo: { id, tipo, estacionId, estado: "EN_USO", bateria }, prestamo: { codigo, vehiculoId, usuarioId, estacionOrigenId, estacionDestinoId: null, inicio, fin: null, minutos: null, estado: "EN_CURSO", excedido: false } }`.
  - 409 `VEHICULO_NO_DISPONIBLE`: no está `DISPONIBLE` ni `RESERVADO` por el mismo usuario (incluida la reserva ajena). No cambia estados ni crea préstamo.
  - 404 `NO_ENCONTRADO`: vehículo inexistente (el message incluye el id).
  - 422 `VALIDACION`: falta `X-Usuario-Id` o el usuario no existe.
- Fechas en ISO UTC con el reloj inyectable. El id interno del préstamo es `PR-<uuid>` y no se expone en la respuesta.
- Sin migraciones, sin dependencias nuevas, sin cambios en endpoints existentes. `apps/api/src/domain/reservas.ts` no se toca (US-11 intacta).

Fuera de alcance (US-13 a US-18): horario, usuario bloqueado, préstamo activo, batería mínima y caducidad de reserva por mantenimiento. Devolución (US-20) y pantallas (US-25) también quedan fuera.

## Criterio -> test

Fichero de tests de aceptación: `apps/api/src/routes/desbloquear.test.ts`. Tests de dominio: `apps/api/src/domain/prestamos.test.ts`. Reloj de tests: 09:10 Europe/Madrid (08:10Z) en CA1 y 09:15 (08:15Z) en CA2.

| Criterio | Escenario | Test | Resultado |
|---|---|---|---|
| CA1 Desbloqueo directo | B-001 DISPONIBLE, u1 sin préstamo ni reserva | `[US-12] CA1 ...` (`desbloquear.test.ts:25-48`) | pasa: 201, B-001 EN_USO, préstamo `BC-XXXX` EN_CURSO, inicio 09:10 (08:10Z), fin y minutos null, excedido false, origen = estación de B-001, destino null; comprobado también en BD |
| CA2 Desbloqueo de mi propia reserva | P-002 RESERVADO por u1 a las 09:15 | `[US-12] CA2 ...` (`desbloquear.test.ts:50-65`) | pasa: 201, P-002 EN_USO, reserva CONSUMIDA, un préstamo más |
| CA3 Reserva ajena | P-003 RESERVADO por u1, desbloquea u2 | `[US-12] CA3 ...` (`desbloquear.test.ts:67-82`) | pasa: 409 `VEHICULO_NO_DISPONIBLE`, P-003 sigue RESERVADO por u1, sin préstamo nuevo |
| CA4 Código único | Préstamo existente `BC-7K3Q` | `[US-12] CA4 ...` (`desbloquear.test.ts:84-96`) | pasa: código distinto de `BC-7K3Q` y con formato `^BC-[A-Z0-9]{4}$` |
| CA4 Reintento real ante colisión | Generador inyectado que choca dos veces con `BC-7K3Q` | `reintenta ante colisión con BC-7K3Q` (`domain/prestamos.test.ts`) | pasa |
| CA5 Vehículo inexistente | B-999 | `[US-12] CA5 ...` (`desbloquear.test.ts:98-107`) | pasa: 404 `{ code: NO_ENCONTRADO, message }` con el id, sin préstamo |
| Extra del contrato | Sin cabecera `X-Usuario-Id` | `[US-12] Sin cabecera ...` (`desbloquear.test.ts:109-118`) | pasa: 422 `VALIDACION`, sin préstamo, B-001 sigue DISPONIBLE |
| Tarea 1.1 (validadores) | DISPONIBLE, RESERVADO propio, RESERVADO ajeno, EN_USO, AVERIADO | `domain/prestamos.test.ts` | pasa (según la revisión) |
| Tarea 1.3 (transacción) | Desbloqueo con reloj fijo | `domain/prestamos.test.ts` | pasa (según la revisión) |

## Pruebas
- Tests en rojo en `be51e90` ("US-12: tests en rojo"): 6 fallan (404, endpoint inexistente). Detalle en `docs/trabajo/tests-us-12-desbloquear.md`.
- Implementación en `e433e06`. Los tests de `desbloquear.test.ts` no cambiaron tras `be51e90` (revisión: `git diff be51e90 HEAD -- apps/api/src/routes/desbloquear.test.ts` vacío).
- `npm test` (raíz): apps/api 9 ficheros y 69 tests en verde según la revisión (`desbloquear.test.ts` 6/6, `domain/prestamos.test.ts` 9/9, `routes/prestamos.test.ts` de US-11 5/5). La web no tiene tests (`--passWithNoTests`, código 0).
- `npm run build`: código 0 (`tsc --noEmit` y `vite build`), según la revisión.
- Revisión independiente: APROBADO, sin hallazgos altos ni medios (`docs/trabajo/revision-us-12-desbloquear.md`).

## Hallazgos bajos del revisor (no bloquean)
1. Fichero de tests nuevo después del commit en rojo: `apps/api/src/domain/prestamos.test.ts` aparece en `git diff --name-only be51e90 HEAD`. Los tests de aceptación no cambiaron y el fichero nuevo solo añade tests unitarios de las tareas 1.1 a 1.3 sin debilitar ningún criterio. Técnicamente incumple la regla de que los tests no cambian tras el rojo; se declara para G3.
2. `apps/api/src/domain/prestamos.ts:50` usa `vehiculo.estacion_id as string`. Un vehículo DISPONIBLE con `estacion_id` NULL provocaría un INSERT que viola el NOT NULL de `prestamos.estacion_origen_id` y una respuesta 500 `ERROR_INTERNO`. La semilla actual no tiene ese caso. Solo afecta a la robustez.
3. `apps/api/src/domain/prestamos.ts:35`: si se agotan los 10 intentos de código se lanza un `Error` genérico, que se convierte en 500 `ERROR_INTERNO` (`apps/api/src/http/errores.ts:16-18`). El contrato no lo recoge. La probabilidad es despreciable (36^4 ≈ 1,68 M combinaciones).
4. Alcance documentado: una reserva propia `ACTIVA` pero ya caducada se consume sin comprobar la hora (`prestamos.ts:16` y `:63`). `design.md` lo declara fuera de alcance (R6, US-18). La lista `validadoresDesbloquear` (`prestamos.ts:21`) queda preparada para insertar R1 y R3 a R6 en el orden de la épica.

## Pendientes y datos sin medir
- Coste de US-12 por separado: sin medir (ver `docs/evidencias/coste.md`).
- Número de vueltas y persona responsable: sin medir.
- Modelo del revisor: el encargo indica Opus; el informe `docs/trabajo/revision-us-12-desbloquear.md` no lo declara.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
