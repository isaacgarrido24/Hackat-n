# Tests en rojo: US-11 (reservar)

Fichero: `apps/api/src/routes/prestamos.test.ts`. Reloj de tests por defecto (2026-12-01 09:10 Europe/Madrid).

| Criterio | Test | Resultado |
|---|---|---|
| CA1 | `[US-11] CA1 Reserva de un patinete disponible: 201, vehículo RESERVADO y reserva ACTIVA 09:10-09:20` | rojo (404, endpoint inexistente) |
| CA1 (expiraEn) | `[US-11] CA1 expiraEn = creadaEn + 10 min (09:10 -> 09:20) en la respuesta` | rojo (404) |
| CA2 | `[US-11] CA2 Vehículo ya reservado por otro: 409 VEHICULO_NO_DISPONIBLE sin cambios` | rojo (404 en la primera reserva) |
| CA3 | `[US-11] CA3 Vehículo inexistente: 404 con { code, message } y sin reserva` | rojo (mensaje genérico, no contiene B-999) |
| Sin cabecera | `[US-11] Sin cabecera X-Usuario-Id: 422 VALIDACION y sin reserva` | rojo (404 en vez de 422) |

Suposiciones (de design.md): cuerpo `{ vehiculo, reserva }` con `reserva.creadaEn`, `reserva.expiraEn`, `reserva.estado`; en BD, columnas `creada_en`/`expira_en`. CA3 exige que el message contenga `B-999` para no pasar por el 404 genérico de ruta no montada.

Ejecución: `npx vitest run src/routes/prestamos.test.ts` en `apps/api`: 5 fallan, 0 errores de sintaxis.
