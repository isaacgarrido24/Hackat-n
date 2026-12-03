# Implementación US-42

- `apps/api/src/domain/incidencias.ts`: `DESCRIPCION_MIN`, `DESCRIPCION_MAX`, `validarDescripcion`; `reportarIncidencia` acepta `descripcion` unknown, valida antes de la transacción y guarda el texto recortado.
- `apps/api/src/routes/incidencias.ts`: `descripcion: z.unknown().optional()` (zod solo valida tipo; `.optional()` es necesario para que la ausencia llegue al dominio como DESCRIPCION_INVALIDA).
- `openspec/changes/us-42-validar-descripcion/tasks.md`: tareas marcadas.
- `docs/trabajo/contrato-us-42-validar-descripcion.md`.

Resultado: `npm run build` OK; `npm test`: 23 ficheros, 198 tests en verde. Sin desviaciones.
