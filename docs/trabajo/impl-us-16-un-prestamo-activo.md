# Implementación US-16: un préstamo activo

- Nuevo `apps/api/src/domain/actividad.ts`: `actividadDeUsuario(db, usuarioId)` (SQL parametrizado) y validador `sinPrestamoActivo`.
- `domain/reservas.ts` y `domain/prestamos.ts`: campo opcional `actividad` en los contextos; validador insertado tras R2 y antes de R5; actividad calculada dentro de la transacción antes de `runRules`.
- 409 por defecto en `statusFor` (sin cambios).
- Tests: `npm test` 117/117 en verde (16 ficheros, incluidos US-11 a US-17); `npm run build` OK.
- Desviaciones: ninguna.
