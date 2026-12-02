# Implementación US-1: listar estaciones

## Cambios
- Nuevo `apps/api/src/routes/estaciones.ts`: `GET /estaciones`, filtro `activa = 1` en SQL, orden con `Intl.Collator('es-ES')`, respuesta `{id, nombre, capacidad}`.
- `apps/api/src/routes/index.ts`: import y `router.use(estacionesRouter(deps))`; `_deps` renombrado a `deps`.
- `openspec/changes/us-1-listar-estaciones/tasks.md`: tareas 1.1, 1.2 y 2.1 marcadas.
- Tests no editados.

## Resultado de `npm test`
```
✓ src/db/db.test.ts (7 tests)
✓ src/domain/dominio.test.ts (14 tests)
✓ src/routes/estaciones.test.ts (3 tests)
✓ src/http/http.test.ts (6 tests)
Test Files  4 passed (4)
Tests  30 passed (30)
```
Web: sin tests, código 0 por `--passWithNoTests`.

## Desviaciones
Ninguna. Sin commit ni push, por indicación del coordinador.
