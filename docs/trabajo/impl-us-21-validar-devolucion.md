# Implementación US-21

Tocado:
- `apps/api/src/domain/docks.ts` (nuevo): `docksLibres(db, estacionId)`.
- `apps/api/src/domain/prestamos.ts`: validadores `soloTitular`, `estacionOperativa`, `estacionConDock` en `validadoresDevolver` (R7, R8, R9); `CtxDevolver` ampliado con `estacion` (fila o null) y `docksLibres`, consultados una vez dentro de la transacción.
- `openspec/changes/us-21-validar-devolucion/tasks.md`: tareas marcadas.
- `docs/trabajo/contrato-us-21-validar-devolucion.md`.

Desviación autorizada (Bogdan, confirmada en el chat): el test `validadoresDevolver` de `apps/api/src/domain/devolucion.test.ts` (US-20) exigía lista vacía y quedó obsoleto por la spec de US-21. Se sustituyó por la aserción de que es un array (se eliminó `toHaveLength(0)`). Es el único test modificado; los tests de US-21 no se tocaron.

Resultado: `npm run build` y `npm test` en verde.
