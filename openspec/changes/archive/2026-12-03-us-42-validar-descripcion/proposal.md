# Proposal

## Why

Hoy el endpoint de reporte acepta cualquier cadena como descripción, incluso una vacía o de una letra, y rechaza una descripción ausente con el código genérico `VALIDACION`. La épica E4 (regla R1) exige que la descripción sea obligatoria y de 5 a 200 caracteres, con el código propio `DESCRIPCION_INVALIDA` (historia US-42, issue #53). Así el operario recibe avisos con contenido útil y no se llena la cola de incidencias vacías.

## What Changes

- `POST /api/vehiculos/:id/incidencias` responde 422 con `{ code: "DESCRIPCION_INVALIDA", message }` cuando la descripción falta, tiene menos de 5 caracteres o más de 200, sin crear ninguna incidencia.
- Con 5 caracteres exactos y con 200 caracteres exactos el reporte se acepta (201).
- La comprobación de longitud pasa a ser una regla del dominio con código propio. La forma del cuerpo en zod deja de exigir que `descripcion` sea una cadena, para que su ausencia dé `DESCRIPCION_INVALIDA` y no `VALIDACION`.

Fuera de alcance (cada una es su propia historia):
- `BATERIA` solo en patinetes (US-43, R2), duplicadas (US-44, R3) y límite diario (US-45, R4).
- Efecto en el estado del vehículo (US-46 a US-48).
- Pantalla web y sus avisos (US-57).

## Capabilities

### New Capabilities

### Modified Capabilities
- `incidencias`: se añade el requisito de descripción obligatoria de 5 a 200 caracteres con el código `DESCRIPCION_INVALIDA`; los requisitos de US-41 no cambian.

## Impact

- Código: `apps/api/src/domain/incidencias.ts` (nueva regla de validación) y `apps/api/src/routes/incidencias.ts` (zod deja de validar `descripcion`).
- API: ningún endpoint nuevo ni código de error nuevo en la base: `DESCRIPCION_INVALIDA` ya figura entre los 422 de `apps/api/src/domain/errors.ts`.
- Datos: sin cambios de esquema.
- Dependencias: US-41 (endpoint de reporte) ya en `main`.
