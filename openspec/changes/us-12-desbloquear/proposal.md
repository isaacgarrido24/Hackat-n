# Proposal

## Why

Un USUARIO debe poder empezar su viaje en segundos, con o sin reserva previa (historia US-12, issue #17, regla R2 de E2). Es el paso que convierte un vehículo disponible o reservado en un préstamo en curso, y sobre él se apoyan la devolución y las demás reglas de E2.

## What Changes

- Nuevo endpoint `POST /api/vehiculos/:id/desbloquear`.
- Si el vehículo está `DISPONIBLE`, o `RESERVADO` por el mismo usuario, pasa a `EN_USO` y se crea un préstamo `EN_CURSO` con código único `BC-` + 4 alfanuméricos en mayúsculas.
- Si desbloquea su propia reserva, la reserva pasa a `CONSUMIDA`.
- Responde 201 con `{ vehiculo, prestamo }`, 404 si el vehículo no existe y 409 `VEHICULO_NO_DISPONIBLE` en cualquier otro caso (incluida una reserva ajena).
- Reutiliza la lista ordenada de validadores de US-11 con un contexto que incluye la reserva activa del vehículo.

Fuera de alcance: R1, R3, R4, R5 y R6 (US-13 a US-18), la devolución (US-20) y las pantallas (US-25).

## Capabilities

### New Capabilities

### Modified Capabilities
- `prestamos-reservas`: se añaden los requisitos de desbloqueo e inicio de préstamo; los requisitos de reserva existentes no cambian.

## Impact

- Código: `apps/api/src/domain/` (validador R2 de desbloqueo y creación del préstamo) y `apps/api/src/routes/prestamos.ts` (nueva ruta).
- API: un endpoint nuevo bajo `/api`; sin cambios en los existentes.
- Datos: usa las tablas `vehiculos`, `reservas` y `prestamos` de la base común; sin migraciones.
