# [US-16] Un préstamo activo por usuario

Closes #21

Historia US-16 (issue #21), regla R4 de E2 (caso «Doble» de la épica). Change `openspec/changes/us-16-un-prestamo-activo/`. Contrato en `docs/trabajo/contrato-us-16-un-prestamo-activo.md`. Regla de E2 cubierta: R4 (un préstamo activo por usuario), aplicada a reservar y a desbloquear. R3 y R6 quedan fuera (US-15 y US-18); la verificación del orden completo de validación es US-19.

Estado: APROBADO en G3 (aceptado según el encargo). Revisión independiente realizada con Opus según el encargo (el informe no declara el modelo): APROBADO, sin hallazgos altos.
- **Hallazgo 1 (media) PENDIENTE**: falta el test de R4 antes que R5 al reservar.
- **Hallazgo 2 (media)**: el campo opcional `actividad` es decisión de diseño; cubrir en US-19.
- **Hallazgo 3 (baja) PENDIENTE**: CA5 dice 09:15 y el test usa 09:10; relevante al llegar US-18.
- **Hallazgos 4 y 5 (baja)**: tal cual, sin corrección en esta historia.

Commits (en este orden):
- `f28c243` US-16: spec aprobada en G2 (change de OpenSpec)
- `c393988` US-16: tests en rojo
- `c77e25d` US-16: limitar a una reserva o préstamo en curso por usuario (implementación y contrato)

## Historial
- La spec se commiteó antes que los tests (`f28c243` antes que `c393988`). El revisor comprobó con `git diff f28c243 HEAD -- openspec/changes/us-16-un-prestamo-activo/specs openspec/changes/us-16-un-prestamo-activo/design.md` que no cambió tras G2 (salida vacía).
- Los tests de aceptación (`apps/api/src/routes/prestamo-activo.test.ts`) y los unitarios del validador (`apps/api/src/domain/actividad.test.ts`) los escribió el probador y están en `c393988`, antes del código. El revisor comprobó con `git diff c393988 HEAD -- apps/api/src/routes/prestamo-activo.test.ts apps/api/src/domain/actividad.test.ts` que no cambiaron después (salida vacía).
- Sin excepción de proceso en esta historia: los tests unitarios también están en el commit en rojo.

## Resumen
- Nuevo módulo `apps/api/src/domain/actividad.ts`: `actividadDeUsuario(db, usuarioId)` (SQL parametrizado con `?`) y el validador `sinPrestamoActivo`. Responde 409 `PRESTAMO_ACTIVO` si el usuario tiene un préstamo `EN_CURSO`, o una reserva `ACTIVA` sobre un vehículo distinto del objetivo.
- La reserva `ACTIVA` sobre el mismo vehículo no bloquea: permite desbloquear lo reservado. Un préstamo `FINALIZADO` no cuenta, y el límite se aplica a cada usuario por separado.
- El validador va después de R2 y antes de R5 en las dos listas: `apps/api/src/domain/reservas.ts:20` (`[dentroDeServicio, vehiculoDisponible, sinPrestamoActivo, bateriaSuficiente]`) y `apps/api/src/domain/prestamos.ts:24` (con `vehiculoDesbloqueable`). El orden es R1, R2, R4, R5. R3 (US-15) se insertará entre R2 y R4.
- La actividad se calcula dentro de `db.transaction`, antes de `runRules` (`reservas.ts:28` y `prestamos.ts:46`), así que un 409 no deja cambios.
- Campo nuevo **opcional** `actividad` en `CtxReservar` y `CtxDesbloquear`. Sin cambios en entradas ni en respuestas 2xx. Sin migraciones, sin endpoints nuevos y sin dependencias nuevas. El 409 sale de `statusFor` por defecto (`errors.ts:15`).

## Criterio -> test

Fichero de tests de aceptación: `apps/api/src/routes/prestamo-activo.test.ts`. Tests unitarios del validador: `apps/api/src/domain/actividad.test.ts`.

| Criterio | Escenario | Test | En rojo (`c393988`) | En verde (`c77e25d`) y mutación que lo detecta |
|---|---|---|---|---|
| CA1 reservar con préstamo EN_CURSO | B-002 con B-001 en préstamo: 409 `PRESTAMO_ACTIVO`, sin cambios | `routes/prestamo-activo.test.ts:30` | FALLA (201 en vez de 409) | ok; falla si se quita `actividad` en reservarVehiculo (mutación c1, 1 fallo) |
| CA2 desbloquear con reserva ACTIVA de otro | B-002 con reserva ACTIVA sobre P-002: 409 `PRESTAMO_ACTIVO`, sin cambios | `routes/prestamo-activo.test.ts:44` | FALLA (201 en vez de 409) | ok; falla si se quita `actividad` en desbloquearVehiculo (mutación c2, 2 fallos) |
| CA3 préstamo FINALIZADO no cuenta | Desbloquear tras devolver: 201 | `routes/prestamo-activo.test.ts:59` | pasa (regresión) | ok; falla si se quita el filtro `estado='EN_CURSO'` (mutación e, 1 fallo) |
| CA4 otro usuario no afectado | u2 desbloquea con u1 en préstamo: 201 | `routes/prestamo-activo.test.ts:69` | pasa (regresión) | ok; falla si se quita el filtro por usuario (mutación f, 1 fallo) |
| CA5 reserva propia del mismo vehículo no cuenta | Desbloquear P-002 con reserva propia ACTIVA: 201 | `routes/prestamo-activo.test.ts:79` y `domain/actividad.test.ts:17` | pasa (regresión) | ok; falla si se quita la excepción del mismo vehículo (mutación d, 4 fallos: CA5, US-12 CA2, desbloquearVehiculo de US-12 y el unitario) |
| Orden R2 antes que R4 al desbloquear | Vehículo `RESERVADO` por otro: `VEHICULO_NO_DISPONIBLE` y no `PRESTAMO_ACTIVO` | `routes/prestamo-activo.test.ts:88` | pasa (regresión) | ok; mutación b (R4 antes que R2 en las dos listas, 2 fallos: :88 y :102) |
| Orden R2 antes que R4 al reservar | Idem al reservar | `routes/prestamo-activo.test.ts:102` | pasa (regresión) | ok; mutación b |
| Orden R4 antes que R5 al desbloquear | P-018 al 19 % con préstamo EN_CURSO: `PRESTAMO_ACTIVO` y no `BATERIA_INSUFICIENTE` | `routes/prestamo-activo.test.ts:116` | FALLA (`BATERIA_INSUFICIENTE` en vez de `PRESTAMO_ACTIVO`) | ok; mutación a (R5 antes que R4 en las dos listas, 1 fallo) |
| Orden R4 antes que R5 al reservar | Sin test | — | — | **PENDIENTE**: la mutación a1 (R5 antes que R4 solo en reservar) deja la suite en 117/117 en verde (hallazgo 1) |
| Validador `sinPrestamoActivo` | 5 casos unitarios | `domain/actividad.test.ts:11-25` | FALLA (módulo `./actividad.js` inexistente) | ok |

## Hallazgos del revisor
Revisión independiente en `docs/trabajo/revision-us-16-un-prestamo-activo.md`: **APROBADO**, sin hallazgos altos. Revisión realizada con Opus según el encargo; el informe no declara el modelo.

1. **(media) PENDIENTE.** No hay test de R4 antes que R5 al reservar. Se invirtió solo la lista de reservar (`apps/api/src/domain/reservas.ts:20`, `[..., bateriaSuficiente, sinPrestamoActivo]`) y la suite siguió en verde: 117/117 (mutación a1). La spec solo pide ese escenario al desbloquear (`specs/prestamos-reservas/spec.md`, escenario «El límite gana a la batería»), así que la spec está cubierta. Pero `design.md` exige «después de R2 y antes de R5 en las dos listas», y `tasks.md` 2.2 está marcada como hecha («R4 antes que R5, al reservar y al desbloquear») sin un test que la respalde. No se corrige en esta entrega (las evidencias no tocan código ni tests); la persona responsable decide si se cubre antes del merge o en US-19.
2. **(media) Aceptado por diseño; cubrir en US-19.** Si el contexto no trae el campo opcional `actividad`, la regla deja pasar (`apps/api/src/domain/actividad.ts:19`, `if (!actividad) return null;`). Hoy los dos caminos de producción lo pasan siempre (`reservas.ts:28` y `prestamos.ts:46`, dentro de `db.transaction` y antes de `runRules`), y son los únicos que llaman a los validadores fuera de los tests (comprobado por el revisor con grep). Las mutaciones c1 y c2 demuestran que los tests de integración detectan si se olvida en cualquiera de los dos. El riesgo es futuro: un camino nuevo que construya el contexto sin `actividad` saltaría R4 en silencio. `actividad.test.ts:23` fija ese comportamiento como esperado. Es una decisión de `design.md` (Decisions y Risks), no una desviación. Se cubrirá en US-19 con un test sobre el contexto real.
3. **(baja) PENDIENTE.** CA5 dice «son las 09:15», pero el test (`routes/prestamo-activo.test.ts:79-86`) usa el reloj por defecto, 09:10 en Europe/Madrid (`apps/api/src/clock.ts`, `DEFAULT_TEST_NOW`). La reserva que crea el test caduca a las 09:15 en Madrid (08:15Z, `:26`). Hoy no cambia el resultado. Cuando llegue US-18 (R6), el test a las 09:10 no comprobará el límite de las 09:15 que describe el escenario, y el título del test promete 09:15 sin cumplirlo.
4. **(baja) Tal cual.** Carreras: better-sqlite3 es síncrono y la lectura de la actividad, las validaciones y las escrituras van en la misma `db.transaction`, así que en un proceso no puede colarse otra petición en medio. Ninguna restricción de la base de datos (por ejemplo, un índice único parcial) impide dos préstamos `EN_CURSO` por usuario si hubiera varios procesos. Límite conocido; la historia no lo pide.
5. **(baja) Tal cual.** `actividad.test.ts:8` construye el contexto con `as never`, lo que salta el tipado de `CtxReservar` y `CtxDesbloquear`: si cambia la interfaz, el test no lo detectaría al compilar.

Sin hallazgos en el resto de la revisión: seguridad (SQL parametrizado, sin secretos, sin dependencias nuevas, sin llamadas a IA); el código coincide con la spec; el 409 sale con `{ code, message }` según el contrato; alcance limitado a `actividad.ts`, `reservas.ts`, `prestamos.ts` y los documentos del change; ningún hallazgo `SPEC-DESVIADA`.

## Pruebas
- Tests en rojo en `c393988`: 3 fallos de aserción (CA1, CA2 y orden R4 antes que R5) y 5 pasan; el unitario `actividad.test.ts` no carga porque el módulo no existe.
- Implementación en `c77e25d`: `npm test` en la API: 16 ficheros, 117/117 en verde (incluye US-11 a US-17). La web no tiene tests (código 0). `npm run build` OK.
- Mutaciones del revisor: 8 en total. Se detectan 7 (a, b, c1, c2, d, e, f) y sobrevive 1 (a1, hallazgo 1). Todas se restauraron con `git checkout`.
- Evidencia de historial: `git log --oneline origin/main..HEAD` → `f28c243`, `c393988`, `c77e25d`, en ese orden.

## Pendientes y datos sin medir
- Hallazgo 1 (media): PENDIENTE. Test de R4 antes que R5 al reservar, o corrección de la tarea 2.2.
- Hallazgo 2 (media): aceptado por diseño; cubrir en US-19.
- Hallazgo 3 (baja): PENDIENTE; relevante al llegar US-18 (R6).
- Hallazgos 4 y 5 (baja): tal cual.
- Coste de US-16 por separado: sin medir (ver `docs/evidencias/coste.md`).
- Número de vueltas de US-16 y persona responsable: sin medir. Hay una sola revisión registrada; ningún fichero registra correcciones de implementación.
- Modelo del escribano (Haiku 5.5): sin medir.
- Modelo del revisor: Opus según el encargo; el informe `docs/trabajo/revision-us-16-un-prestamo-activo.md` no lo declara.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
