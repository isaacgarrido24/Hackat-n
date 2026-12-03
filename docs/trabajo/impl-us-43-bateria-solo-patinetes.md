# Impl US-43: BATERIA solo sobre patinetes

Rama: `us-43-bateria-solo-patinetes`. Sin desviaciones de la spec.

## Cambios
- `apps/api/src/domain/incidencias.ts`: `reportarIncidencia` lee `id, tipo` del vehículo; tras el 404, si `tipo === 'BATERIA'` y el vehículo no es `PATINETE`, lanza `DomainError('TIPO_NO_APLICABLE', ...)` dentro de la transacción y antes del INSERT.
- `routes/incidencias.ts` y `errors.ts`: sin cambios (TIPO_NO_APLICABLE ya estaba en CODIGOS_422).
- `docs/trabajo/contrato-us-43-bateria-solo-patinetes.md`: contrato.
- `openspec/changes/us-43-bateria-solo-patinetes/tasks.md`: tareas marcadas.

## Comandos y resultado
- `npm run build`: api (tsc --noEmit) y web (tsc + vite build) OK.
- `npm test`: api 28 ficheros, 241 tests pasados; web sin tests (passWithNoTests).
- Sin commit (según instrucción).
