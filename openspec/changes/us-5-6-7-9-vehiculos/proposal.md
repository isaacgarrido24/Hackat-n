# Proposal

## Why

US-5 (#10), US-6 (#11), US-7 (#12) y US-9 (#14) de E1: el usuario necesita buscar un vehículo concreto con filtros combinables, ver qué patinetes tienen batería baja y no ver lo que no puede encontrar físicamente (E1 R1, R5, R6, R7). Comparten la misma ruta y la misma validación, por eso van en un solo change.

## What Changes

- Nueva `GET /api/vehiculos` con filtros combinables con Y: `tipo` (`BICI`/`PATINETE`), `estacionId`, `soloDisponibles` (`true`/`false`) y `bateriaMin` (entero 0–100; solo devuelve patinetes).
- Solo se devuelven vehículos presentes (no `EN_USO`) en estaciones activas (D4), ordenados por id.
- Cada vehículo lleva `reservable` y `bateriaBaja` (R6, D7, D8, D12).
- Errores: 422 `VALIDACION` si un filtro tiene forma inválida (D6); 404 `NO_ENCONTRADO` si `estacionId` no existe o está inactiva (D3); la forma se valida antes que la existencia (D11).
- Fuera de alcance: UI (US-8), reservar (E2).

## Capabilities

### New Capabilities
- `busqueda-vehiculos`: búsqueda de vehículos visibles de la flota con filtros.

### Modified Capabilities

## Impact

- Nuevo router `apps/api/src/routes/vehiculos.ts` y una línea de montaje en `routes/index.ts`. Reutiliza la forma pública del vehículo del change `us-2-3-4-estaciones` (o la crea si este se aplica antes). Sin cambios de esquema ni de semilla.
