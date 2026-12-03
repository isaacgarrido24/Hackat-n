# Design

## Context

No existe ruta de vehículos. `domain/bateria.ts` define `BATERIA_MINIMA = 20` (lo usa E2). `http/errores.ts` convierte `ZodError` en 422 `VALIDACION` y `DomainError('NO_ENCONTRADO')` en 404. Otras rutas ya validan con zod (`routes/bonos.ts`).

## Goals / Non-Goals

**Goals:**
- Una sola consulta de vehículos visibles con los filtros, validada con zod (forma) y el dominio (existencia de estación).

**Non-Goals:**
- Paginación, ordenaciones alternativas, UI.

## Decisions

- Router `routes/vehiculos.ts` con un esquema zod de query: `tipo` enum, `estacionId` string, `soloDisponibles` `'true'|'false'`, `bateriaMin` entero 0–100 coaccionado desde string. Parse primero (422) y después comprobar la estación (404): así se cumple D11 sin lógica extra.
- SQL: `vehiculos JOIN estaciones ON activa = 1` con `estado IN (presentes)` y los filtros como parámetros (nunca interpolados); `ORDER BY id`.
- `bateriaMin` aplica `tipo = 'PATINETE' AND bateria >= ?`.
- `reservable` y `bateriaBaja` con la función compartida de forma pública del vehículo (ver change `us-2-3-4-estaciones`) y `BATERIA_MINIMA`, no con un 20 literal.

## Risks / Trade-offs

- Parámetros de query repetidos (`?tipo=BICI&tipo=PATINETE`) llegan como array: el esquema zod los rechaza con 422.
