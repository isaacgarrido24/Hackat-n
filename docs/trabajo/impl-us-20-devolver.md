# Implementación US-20: devolver

## Tocado
- `apps/api/src/domain/prestamos.ts`: `devolverVehiculo` (transaccional: 404, PRESTAMO_YA_FINALIZADO, `runRules`, escritura) y `validadoresDevolver` exportada vacía.
- `apps/api/src/routes/prestamos.ts`: `POST /api/prestamos/:id/devolver` (422 sin cabecera o sin estacionId).
- `docs/trabajo/contrato-us-20-devolver.md`; tareas marcadas en tasks.md.

## Tests
- `npm run build` OK. `npm test`: 21 ficheros, 154 tests en verde (devolver.test.ts y devolucion.test.ts incluidos).

## Desviaciones
- Ninguna. R7, R8, R9, batería, exceso e importe no se implementan (US-21 a US-23, E3). Riesgo conocido de design.md: sin US-21, estación inexistente da error de clave foránea.
