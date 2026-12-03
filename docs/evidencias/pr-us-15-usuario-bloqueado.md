# [US-15] Usuario bloqueado

Closes #20

Historia US-15 (issue #20), regla R3 de E2 (usuario bloqueado). Change `openspec/changes/us-15-usuario-bloqueado/`. Contrato en `docs/trabajo/contrato-us-15-usuario-bloqueado.md`. Regla de E2 cubierta: R3 (usuario bloqueado), aplicada a reservar y a desbloquear mediante el puerto `BloqueoUsuarios`. Sin fuente real de sanciones en esta historia: el puerto por defecto (`sinBloqueos`) no bloquea a nadie. La conexión con la consulta real de sanciones es de E3 (ver aviso a PC3).

Estado: APROBADO en G3, aceptado por PC2 el 2026-12-03. Revisión independiente realizada con Opus según el encargo (el informe no declara el modelo): APROBADO, sin hallazgos altos. Correcciones: 0 vueltas.

Hallazgos pendientes para US-19 (cobertura, severidad media, mismo patrón que US-13 y US-16):
- **H1 (media) PENDIENTE para US-19**: no hay test del orden R3 antes que R4 al desbloquear. El único test de ese orden usa reservar. Mutación: solo en la lista de desbloquear se invierten R3 y R4 y la suite sigue en 129/129.
- **H2 (media) PENDIENTE para US-19**: no hay test de los órdenes R2 antes que R3 y R3 antes que R5 al reservar. Los dos tests correspondientes usan desbloquear. Mutaciones: solo en reservar, con R2 y R3 invertidos, o con R5 antes que R3, la suite sigue en 129/129.
- **H3 (media) PENDIENTE para US-19**: el test del reloj inyectado solo ejercita reservar. Mutación: `ahora` = `new Date()` solo en desbloquear sobrevive (129/129).

Hallazgos bajos (informativos, sin corrección en esta historia):
- **Excepción del puerto**: si `estaBloqueado` lanza, la respuesta es 500 `ERROR_INTERNO`. La transacción se revierte (no se crea reserva y B-004 sigue DISPONIBLE). Es fail-closed. Ni el contrato ni el design lo documentan (verificado con un test temporal, borrado después).
- **Puerto síncrono**: `estaBloqueado` devuelve `boolean` y se llama dentro de `db.transaction` de better-sqlite3. Una implementación asíncrona no encaja (una Promise es truthy y bloquearía a todo el mundo). El tipo lo impide al compilar; el contrato no lo dice de forma explícita.
- **Consulta aunque falle antes**: el puerto se consulta siempre, también cuando R1 o R2 ya fallan, porque el contexto se construye antes de `runRules`. No cambia el resultado. El `message` es genérico y no lleva fecha de fin (suposición del design).
- **Calidad de tests**: `apps/api/src/domain/bloqueo.test.ts:8` usa `as never` (salta el tipado del contexto). Cosmético: el import de `BloqueoUsuarios` en `apps/api/src/routes/index.ts:8` va separado por una línea en blanco.

Commits (en este orden):
- `95bd6e7` US-15: spec aprobada en G2 (change de OpenSpec)
- `b619305` US-15: tests en rojo
- `8bffa19` US-15: puerto de usuario bloqueado y validador R3 (implementación y contrato)

## Historial
- La spec se commiteó antes que los tests (`95bd6e7` antes que `b619305`). Tras G2, `spec.md`, `design.md` y `proposal.md` no cambiaron: solo cambió `tasks.md` (casillas `[ ]` a `[x]`).
- Los tests (`apps/api/src/routes/bloqueo.test.ts` y `apps/api/src/domain/bloqueo.test.ts`) y el helper `apps/api/src/test/helpers.ts` están en `b619305`. No cambiaron después (`git diff b619305 HEAD` sobre esos ficheros: vacío).
- Sin excepción de proceso: los tests están en el commit en rojo. El helper `makeTestApp` gana la opción `bloqueos?` y es retrocompatible.

## Resumen
- Nuevo módulo `apps/api/src/domain/bloqueo.ts`: el puerto `BloqueoUsuarios { estaBloqueado(usuarioId, ahora): boolean }`, `sinBloqueos` (nadie bloqueado por defecto) y el validador `usuarioNoBloqueado`. Responde 409 `USUARIO_BLOQUEADO` (message genérico).
- El validador va tras R2 y antes de R4 en las dos listas: `apps/api/src/domain/reservas.ts:21` (`[dentroDeServicio, vehiculoDisponible, usuarioNoBloqueado, ...]`) y `apps/api/src/domain/prestamos.ts:25`. El orden es R1, R2, R3, R4, R5.
- El puerto se consulta dentro de la transacción, antes de `runRules` (`reservas.ts:26-29` y `prestamos.ts:43-47`), así que un 409 no deja cambios.
- Retrocompatibilidad: `createApp({ db, now, bloqueos? })`, `Deps` (`routes/index.ts:10`), `prestamosRouter` y las funciones de dominio aceptan `bloqueos` opcional; por defecto `sinBloqueos`. Sin SQL nuevo, sin migraciones, sin endpoints nuevos y sin dependencias nuevas. `statusFor` da 409 por defecto (`errors.ts:15`). `server.ts` no se toca.

## Aviso para PC1
- `createApp` y `Deps` ganan `bloqueos?: BloqueoUsuarios` (opcional, retrocompatible). Los tests previos de US-11 a US-17 pasan sin pasar `bloqueos`.

## Aviso para PC3 (conexión de E3)
- Para conectar la consulta real de sanciones hay que pasar `bloqueos` en `apps/api/src/server.ts`, por ejemplo: `const bloqueos: BloqueoUsuarios = { estaBloqueado: (id, ahora) => /* consulta de sanciones */ false }; const app = createApp({ db, now: () => new Date(), bloqueos });` (ejemplo del contrato).
- El puerto es **síncrono**: `estaBloqueado` debe devolver `boolean`, no una Promise, porque se llama dentro de `db.transaction` de better-sqlite3.
- Si el puerto lanza, la respuesta es 500 `ERROR_INTERNO` y la transacción se revierte (ninguna reserva ni préstamo nuevo). Es fail-closed.
- El puerto se consulta también cuando R1 o R2 ya fallan. El `message` del 409 es genérico y no incluye fecha de fin del bloqueo.

## Criterio -> test

Fichero de tests de aceptación: `apps/api/src/routes/bloqueo.test.ts` (8 tests). Tests unitarios del validador: `apps/api/src/domain/bloqueo.test.ts` (4 tests). Total de la suite: 129/129 en 18 ficheros.

| Criterio | Escenario | Test | En rojo (`b619305`) | En verde (`8bffa19`) y mutación que lo detecta |
|---|---|---|---|---|
| CA1 reservar bloqueado | Reservar estando bloqueado: 409 `USUARIO_BLOQUEADO`, B-004 sigue DISPONIBLE, sin reserva ni préstamo | `routes/bloqueo.test.ts:31` | FALLA (201 en vez de 409) | ok; mutación d (quitar la consulta del puerto en reservar) |
| CA2 desbloquear bloqueado | Desbloquear estando bloqueado: 409 `USUARIO_BLOQUEADO`, sin préstamo | `routes/bloqueo.test.ts:45` | FALLA (201 en vez de 409) | ok; mutación e (quitar la consulta en desbloquear) |
| CA3 implementación por defecto no bloquea | `makeTestApp` sin `bloqueos`: 201 | `routes/bloqueo.test.ts:58` y `domain/bloqueo.test.ts:11` | pasa (ya 201) | ok |
| Usuario no bloqueado no afectado | u3 bloqueado, u1 reserva: 201 | `routes/bloqueo.test.ts:66` | pasa (ya 201) | ok |
| El puerto recibe usuario y `ahora` | El puerto recibe el usuario y el reloj inyectado (solo reservar, H3) | `routes/bloqueo.test.ts:75` | FALLA (puerto no consultado) | ok; mutación f en reservar (1 fallo). En desbloquear sobrevive (H3) |
| Orden R2 antes que R3 | Vehículo no disponible gana al bloqueo (desbloquear P-003) | `routes/bloqueo.test.ts:91` | pasa (ya VEHICULO_NO_DISPONIBLE; guarda de regresión) | ok; mutación c en desbloquear (falla :91). En reservar sobrevive (H2) |
| Orden R3 antes que R4 | El bloqueo gana al límite de un vehículo (reservar B-004) | `routes/bloqueo.test.ts:105` | FALLA (PRESTAMO_ACTIVO) | ok; mutación a. En desbloquear sobrevive (H1) |
| Orden R3 antes que R5 | El bloqueo gana a la batería (desbloquear P-018) | `routes/bloqueo.test.ts:119` | FALLA (BATERIA_INSUFICIENTE) | ok; mutación b. En reservar sobrevive (H2) |
| Validador `usuarioNoBloqueado` | true, false, sin campo; message no vacío | `domain/bloqueo.test.ts:15`, `:21`, `:24` | FALLA (módulo `./bloqueo.js` inexistente) | ok |

## Pruebas
- Tests en rojo en `b619305`: 5 fallos de aserción en la API y 1 fichero unitario sin cargar; 120 tests previos pasan.
- Implementación en `8bffa19`: `npm test` 129/129 en 18 ficheros (incluye `routes/bloqueo.test.ts` (8) y `domain/bloqueo.test.ts` (4)). `npm run build` OK. La web no tiene tests (passWithNoTests).
- Mutaciones del revisor sobre `reservas.ts:21` y `:29` y `prestamos.ts:25` y `:47`, cada una restaurada con `git checkout`. Sobreviven H1, H2 y H3 según la tabla anterior.
- Prueba de excepción (test temporal borrado después): con `estaBloqueado` que lanza, reservar y desbloquear devuelven 500 `ERROR_INTERNO`, 0 reservas nuevas y B-004 sigue DISPONIBLE.

## Pendientes y datos sin medir
- H1, H2 y H3 (media): PENDIENTES para US-19 (orden de validación y reloj inyectado al reservar y al desbloquear).
- Hallazgos bajos: tal cual, sin corrección en esta historia.
- Coste de US-15 por separado: sin medir (ver `docs/evidencias/coste.md`).
- Modelo del escribano (Haiku 5.5): sin medir. Persona responsable de la implementación y de los tests: sin medir. PC2 aceptó G3.
- Modelo del revisor: Opus según el encargo; el informe `docs/trabajo/revision-us-15-usuario-bloqueado.md` no lo declara.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
