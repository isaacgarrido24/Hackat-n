# Design

## Context

Existe la base común archivada: `createApp({ db, now })`, tabla `estaciones(id, nombre, capacidad, activa)` con la semilla de E1, y `routes/index.ts` como punto de montaje donde cada épica añade una línea. Ver proposal.md para el porqué.

## Goals / Non-Goals

**Goals:**
- Endpoint de solo lectura, estable para que US-2 le añada campos sin romper a los clientes.

**Non-Goals:**
- Disponibilidad, semáforo, vehículos y paginación.

## Decisions

- Router propio `routes/estaciones.ts` montado con una línea en `routes/index.ts`.
- Filtrar `activa = 1` en SQL y ordenar en JavaScript con `Intl.Collator('es-ES')`, porque el ordenamiento por defecto de SQLite no aplica collation española (pondría "Ágora" y "Área" al final). Alternativa descartada: collation ICU en SQLite, por dependencia nueva.
- Mapear `activa` (0/1) fuera de la respuesta: solo se exponen `id`, `nombre` y `capacidad`.

## Risks / Trade-offs

- Si la build de Node no incluyera datos ICU completos, la collation podría diferir; mitigado por el test CA3 con el orden exacto esperado.
