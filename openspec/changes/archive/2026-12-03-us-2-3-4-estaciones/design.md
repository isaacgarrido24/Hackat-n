# Design

## Context

US-1 dejó `routes/estaciones.ts` (activa = 1, orden es-ES en JS). La tabla `vehiculos(id, tipo, estacion_id, estado, bateria)` tiene la semilla de E1. Los estados están en `domain/vehiculo-estados.ts` y el umbral de batería (`BATERIA_MINIMA = 20`) en `domain/bateria.ts`. El 404 `NO_ENCONTRADO` ya existe (`DomainError('NO_ENCONTRADO')` → 404 en `domain/errors.ts`).

## Goals / Non-Goals

**Goals:**
- Un módulo de dominio puro con la disponibilidad (R2, R3) y el semáforo (R4), que comparten listado y ficha.
- Una única función que da la forma pública de un vehículo (`reservable`, `bateriaBaja`), compartida con el change `us-5-6-7-9-vehiculos`.

**Non-Goals:**
- Filtros de vehículos, UI.

## Decisions

- `domain/disponibilidad.ts`: `disponibilidad(capacidad, vehiculos)` → `{ bicisDisponibles, patinetesDisponibles, docksLibres }` y `semaforo(...)`. Los estados presentes (`DISPONIBLE`, `RESERVADO`, `AVERIADO`) se definen junto a `vehiculo-estados.ts`, no como literales en la ruta, porque CR1 amplía los estados.
- `domain/vehiculo-publico.ts` (o similar): `aVehiculoPublico(fila)` → `{ id, tipo, estacionId, estado, bateria, reservable, bateriaBaja }` con `bateriaBaja = tipo PATINETE y bateria < BATERIA_MINIMA` (siempre booleano) y `reservable = estado DISPONIBLE y no bateriaBaja` (D8, D12). Lo implementa el primer change que se aplique y lo reutiliza el otro.
- Ficha: `DomainError('NO_ENCONTRADO')` si no existe o `activa = 0`.
- Orden de vehículos por id con comparación de cadenas (`B-` < `P-` y números con 3 dígitos).

## Risks / Trade-offs

- Un vehículo `EN_USO` con `estacion_id` no nulo (dato inconsistente) no debe ocupar dock: se filtra por estado, no solo por estación.
- Los dos changes de E1 tocan la forma del vehículo: si se aplican en paralelo, el segundo debe reutilizar la función del primero.
