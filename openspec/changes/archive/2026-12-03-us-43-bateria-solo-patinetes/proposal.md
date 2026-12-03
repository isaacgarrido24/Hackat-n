# Proposal

## Why

Hoy el endpoint de reporte acepta `BATERIA` sobre cualquier vehículo, también sobre una bici, que no tiene batería. La épica E4 (regla R2) exige que `BATERIA` solo se pueda reportar sobre un patinete y que, si no, la API responda con el código propio `TIPO_NO_APLICABLE` (historia US-43, issue #54). Así no se crean avisos sin sentido que el operario tendría que descartar.

## What Changes

- `POST /api/vehiculos/:id/incidencias` responde 422 con `{ code: "TIPO_NO_APLICABLE", message }` cuando `tipo` es `BATERIA` y el vehículo es una `BICI`, sin crear ninguna incidencia.
- Con `BATERIA` sobre un `PATINETE` el reporte se acepta (201).
- Los demás tipos (`FRENOS`, `PINCHAZO`, `LUCES`, `CADENA`, `OTRO`) siguen aceptándose sobre bicis (201).
- La regla pasa a ser una regla del dominio que lee el tipo del vehículo en la tabla `vehiculos`.

Fuera de alcance (cada una es su propia historia):
- Duplicadas sin resolver (US-44, R3) y límite diario (US-45, R4).
- Efecto en el estado del vehículo (US-46 a US-48).
- Pantalla web y sus avisos (US-57).

## Capabilities

### New Capabilities

### Modified Capabilities
- `incidencias`: se añade el requisito de que `BATERIA` solo aplica a patinetes con el código `TIPO_NO_APLICABLE`; los requisitos de US-41 y US-42 no cambian.

## Impact

- Código: `apps/api/src/domain/incidencias.ts` (la consulta del vehículo pasa a leer también `tipo` y se añade la regla R2). `apps/api/src/routes/incidencias.ts` no necesita cambios.
- API: ningún endpoint nuevo ni código nuevo en la base: `TIPO_NO_APLICABLE` ya figura entre los 422 de `apps/api/src/domain/errors.ts`.
- Datos: sin cambios de esquema; se usa la columna existente `vehiculos.tipo` (`BICI` o `PATINETE`).
- Dependencias: US-41 (endpoint de reporte) y US-42 (R1), ya en `main`; E1 (tipo de vehículo) ya está en la semilla.
