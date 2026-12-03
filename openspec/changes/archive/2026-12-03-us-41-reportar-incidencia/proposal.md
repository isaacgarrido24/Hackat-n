# Proposal

## Why

Hoy no existe forma de avisar de un problema en un vehículo. La épica E4 pide que cualquier USUARIO pueda reportar una incidencia con un tipo y una descripción (historia US-41, issue #52). Es la base de las demás historias de E4: validaciones (US-42 a US-45), efecto en el estado del vehículo (US-46 a US-48), cola del operario y panel.

## What Changes

- Nuevo endpoint `POST /api/vehiculos/:id/incidencias` con `{ tipo, descripcion }`.
- La gravedad se deriva del tipo: `FRENOS` y `PINCHAZO` son `GRAVE`; `BATERIA`, `LUCES`, `CADENA` y `OTRO` son `LEVE`.
- La respuesta correcta es 201 con la incidencia creada (`id`, `vehiculoId`, `usuarioId`, `tipo`, `gravedad`, `descripcion`, `estado` = `ABIERTA`, `creadaEn`, `resueltaEn` = `null`).
- Un vehículo inexistente responde 404.

Fuera de alcance (cada una es su propia historia, no se implementa aquí):
- Validar la descripción: US-42 (R1).
- `BATERIA` solo en patinetes: US-43 (R2).
- Duplicadas sin resolver: US-44 (R3). Máximo 5 por usuario y día: US-45 (R4).
- Cambiar el estado del vehículo, anular reservas y no cobrar el viaje: US-46 a US-48 (R5 a R7). En esta historia reportar una incidencia, sea grave o leve, no modifica el vehículo.
- Cola del operario, cambio de estado de la incidencia y panel: US-49 en adelante.
- Pantalla web de reporte: US-57.

## Capabilities

### New Capabilities
- `incidencias`: reportar una incidencia sobre un vehículo, con su gravedad derivada del tipo y su representación al crearla.

### Modified Capabilities

## Impact

- Código: nuevo módulo de dominio `apps/api/src/domain/incidencias.ts`, nuevo router `apps/api/src/routes/incidencias.ts` y una línea de montaje en `apps/api/src/routes/index.ts`.
- API: un endpoint nuevo; sin códigos de error nuevos (404 `NO_ENCONTRADO` y 422 `VALIDACION` ya existen en la base común).
- Datos: usa la tabla `incidencias` que ya crea `apps/api/src/db/schema.ts`; sin cambios de esquema. La semilla ya trae `IN-001` (B-060, u2).
- Dependencias: E1 (vehículos semilla) y la base común. No depende de E2 ni de E3.
