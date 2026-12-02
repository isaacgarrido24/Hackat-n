# Proposal

## Why

La épica E1 empieza por "saber qué hay y dónde". US-1 (issue #6) es la base de US-2, US-3 y US-4: sin un listado de estaciones activas no hay disponibilidad, ficha ni filtros.

## What Changes

- Nuevo endpoint `GET /api/estaciones` que devuelve las estaciones con `activa = true`, ordenadas por nombre con collation `es-ES` (E1 R1, R7).
- Respuesta: array JSON plano de `{ id, nombre, capacidad }` (decisión confirmada por una persona el 2026-12-02; la historia no fijaba la forma).
- Fuera de alcance: disponibilidad, semáforo y docks libres (US-2), ficha (US-3), vehículos, UI web.

## Capabilities

### New Capabilities
- `catalogo-estaciones`: consulta del catálogo de estaciones activas del campus.

### Modified Capabilities

## Impact

- `apps/api/src/routes/` (nuevo router de estaciones y una línea de montaje en `index.ts`).
- Sin cambios de esquema, semilla ni contrato de errores. Lee la tabla `estaciones` existente.
