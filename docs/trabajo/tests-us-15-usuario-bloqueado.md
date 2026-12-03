# Tests US-15 usuario bloqueado (en rojo)

Ficheros: `apps/api/src/routes/bloqueo.test.ts` (API), `apps/api/src/domain/bloqueo.test.ts` (unidad), `apps/api/src/test/helpers.ts` (ampliado).

Nota: el cambio en `helpers.ts` es retrocompatible. `makeTestApp` gana la opción `bloqueos?: BloqueoUsuarios` y la pasa a `createApp`. Los tests existentes no la pasan y siguen igual. Lo hace el probador porque el hook guardia impide al implementador editar tests.

| Criterio | Test | Resultado hoy |
|---|---|---|
| CA1 reservar bloqueado | routes/bloqueo.test.ts | falla: 201 en vez de 409 |
| CA2 desbloquear bloqueado | routes/bloqueo.test.ts | falla: 201 en vez de 409 |
| CA3 implementación por defecto | routes/bloqueo.test.ts | pasa (ya 201) |
| u1 no bloqueado no afectado | routes/bloqueo.test.ts | pasa (ya 201) |
| El puerto recibe usuario y `ahora` | routes/bloqueo.test.ts | falla: puerto no consultado |
| R2 antes que R3 | routes/bloqueo.test.ts | pasa (ya VEHICULO_NO_DISPONIBLE; guarda de regresión) |
| R3 antes que R4 | routes/bloqueo.test.ts | falla: PRESTAMO_ACTIVO |
| R3 antes que R5 | routes/bloqueo.test.ts | falla: BATERIA_INSUFICIENTE |
| sinBloqueos, usuarioNoBloqueado (true/false/sin campo, message) | domain/bloqueo.test.ts | falla: módulo `./bloqueo.js` inexistente |

Ejecución completa: 5 fallos de aserción en la API, 1 fichero unitario sin cargar; 120 tests previos pasan.
Commit: ver `git log` (`US-15: tests en rojo`).
