# Implementación US-18

Tocado:
- `apps/api/src/domain/mantenimiento.ts`: `caducarReservas(db, now)` en transacción.
- `apps/api/src/routes/mantenimiento.ts`: la respuesta añade `caducadas`.
- `apps/api/src/domain/prestamos.ts`: validador `reservaNoCaducada` (último en `validadoresDesbloquear`), `ultimaReserva` en el contexto calculada en `desbloquearVehiculo`.
- `openspec/changes/us-18-caducar-reservas/tasks.md`: tareas marcadas.
- `docs/trabajo/contrato-us-18-caducar-reservas.md`.

Desviaciones: ninguna. No se tocó ningún test.

Resultado: ver salida de `npm run build` y `npm test` (en verde).
