# Implementación US-11 (reservar)

Capa: api. Rama us-11-reservar.

Tocado:
- `apps/api/src/domain/reservas.ts` (nuevo): validador R2, lista `validadoresReservar` y `reservarVehiculo` en transacción.
- `apps/api/src/domain/reservas.test.ts` (nuevo): test unitario de validadores (tarea 1.1).
- `apps/api/src/routes/prestamos.ts` (nuevo) y una línea en `routes/index.ts`.
- `docs/trabajo/contrato-us-11-reservar.md`, `tasks.md` marcado.

Resultado: `npm run build` OK; `npm test` 6 ficheros, 39 tests en verde (incluidos los 5 de US-11).

Desviaciones: ninguna. El 422 sin cabecera lo lanza la ruta (el middleware no fija usuario). El message del 404 incluye el id.
