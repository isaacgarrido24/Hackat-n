# Implementación US-23

Tocado:
- `apps/api/src/domain/prestamos.ts`: `devolverVehiculo` calcula `excedido` (marca previa o más de `LIMITE_PRESTAMO_MS`, estricto), lo escribe en el UPDATE del préstamo (misma transacción) y devuelve `prestamo.excedido` y `prestamo.excesoDesde`.
- `openspec/changes/us-23-excedido-devolver/tasks.md`: tareas marcadas.
- `docs/trabajo/contrato-us-23-excedido-devolver.md`.

Desviaciones: ninguna. No se tocó ningún test.

Resultado: `npm run build` y `npm test` en verde.
