# Implementación US-22

Tocado:
- `apps/api/src/domain/bateria.ts`: `bateriaTrasViaje(tipo, bateria, minutos)`.
- `apps/api/src/domain/prestamos.ts`: `devolverVehiculo` calcula la batería con los minutos redondeados, la escribe en el UPDATE del vehículo (misma transacción) y la devuelve en `vehiculo.bateria`.
- `openspec/changes/us-22-bateria-devolver/tasks.md`: tareas marcadas.
- `docs/trabajo/contrato-us-22-bateria-devolver.md`.

Desviaciones: ninguna. No se tocó ningún test.

Resultado: `npm run build` y `npm test` en verde.
