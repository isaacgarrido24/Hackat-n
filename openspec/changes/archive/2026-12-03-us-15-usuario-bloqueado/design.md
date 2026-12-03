# Design

## Context

Las listas ordenadas actuales son `[dentroDeServicio, vehiculoDisponible, sinPrestamoActivo, bateriaSuficiente]` en `domain/reservas.ts` y la equivalente en `domain/prestamos.ts`. Los validadores no acceden a la base de datos; las funciones de dominio calculan los datos antes de `runRules` y los ponen en el contexto con campos opcionales (patrón de `actividad` en US-16). `createApp({ db, now })` construye las rutas con `Deps { db, now }`. Ver proposal.md. La regla real de bloqueo es de E3 R5.

## Goals / Non-Goals

**Goals:**
- Un puerto de bloqueos que E3 pueda implementar sin tocar el motor de reglas.
- Cambio retrocompatible: ninguna llamada ni test existente se rompe.

**Non-Goals:**
- La regla de E3 R5, el cálculo de la fecha de fin del bloqueo y R6.

## Decisions

- Nuevo módulo `domain/bloqueo.ts` con la interfaz `BloqueoUsuarios { estaBloqueado(usuarioId: string, ahora: Date): boolean }`, la implementación por defecto `sinBloqueos` y el validador `usuarioNoBloqueado`.
- El contexto de reservar y desbloquear gana un campo **opcional** `bloqueado?: boolean`; un contexto sin él no bloquea (mismo patrón que `actividad`, para no tocar los tests unitarios que construyen contextos a mano).
- `reservarVehiculo` y `desbloquearVehiculo` reciben el puerto como último parámetro opcional (por defecto `sinBloqueos`) y consultan `estaBloqueado(usuarioId, now)` antes de `runRules`.
- `createApp({ db, now, bloqueos? })` y `Deps` ganan `bloqueos` opcional; el router de préstamos lo pasa a las funciones de dominio. Alternativa descartada: leer un fichero o variable de entorno, porque oculta la dependencia.
- Orden final: `[dentroDeServicio (R1), R2, usuarioNoBloqueado (R3), sinPrestamoActivo (R4), bateriaSuficiente (R5)]`.
- `makeTestApp` (`apps/api/src/test/helpers.ts`) debe aceptar la opción `bloqueos` y pasarla a `createApp`. Ese cambio en helpers y todos los tests los escribe el probador antes del código; el implementador solo escribe código de producción (el hook guardia le impide editar ficheros de test).
- Suposición: el cambio de `createApp` es retrocompatible pero toca la base común (PC1); hay que avisar.
- Suposición: E3 (PC3) conectará su implementación real pasando `bloqueos` en el arranque del servidor (`apps/api/src/server.ts`).
- Suposición: el `message` de `USUARIO_BLOQUEADO` es genérico, sin fecha de fin, porque el puerto solo devuelve un booleano.
- El 409 sale de `statusFor` por defecto.

## Risks / Trade-offs

- [Si E3 no conecta su implementación, nadie queda bloqueado] → Es el comportamiento acordado por defecto; E3 debe añadir su test de integración al conectar.
- [El campo opcional se olvida en un camino nuevo] → Los tests de integración de reservar y desbloquear comprueban el rechazo real con un doble.
- [Una futura necesidad de mostrar la fecha de fin] → Habría que ampliar el puerto; queda fuera de esta historia.
