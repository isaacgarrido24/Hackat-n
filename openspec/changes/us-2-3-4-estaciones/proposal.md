# Proposal

## Why

US-2 (#7), US-3 (#8) y US-4 (#9) de E1: el usuario necesita ver la disponibilidad y el semáforo de cada estación y abrir su ficha con los vehículos para decidir a dónde ir y qué vehículo coger (E1 R1, R2, R3, R4, R7). Las tres comparten el mismo cálculo y la misma ruta de ficha, por eso van en un solo change.

## What Changes

- `GET /api/estaciones` añade a cada estación `bicisDisponibles`, `patinetesDisponibles`, `docksLibres` y `semaforo`.
- Nueva `GET /api/estaciones/:id`: el mismo objeto más `vehiculos`, la lista de vehículos presentes (DISPONIBLE, RESERVADO, AVERIADO) ordenada por id. 404 `NO_ENCONTRADO` si la estación no existe o está inactiva (D1).
- Cada vehículo de la ficha usa la misma forma que la búsqueda de vehículos (change `us-5-6-7-9-vehiculos`): `{ id, tipo, estacionId, estado, bateria, reservable, bateriaBaja }`.
- Fuera de alcance: búsqueda de vehículos (US-5 a US-9) y UI (US-8).

## Capabilities

### New Capabilities

### Modified Capabilities
- `catalogo-estaciones`: el listado incluye disponibilidad y semáforo; se añade la ficha de una estación.

## Impact

- `apps/api/src/routes/estaciones.ts` y un módulo de dominio de disponibilidad y semáforo. Sin cambios de esquema ni de semilla.
- Compatible con US-1: solo se añaden campos al listado.
