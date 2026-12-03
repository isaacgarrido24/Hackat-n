# Proposal

## Why

BiciCampus necesita que un USUARIO pueda asegurar un vehículo durante 10 minutos antes de llegar a la estación (historia US-11, issue #16, reglas R2 y R6 de E2). Es la primera pieza del motor de reglas de E2: el resto de historias (US-12 a US-26) se apoyan en este endpoint y en la lista ordenada de validadores.

## What Changes

- Nuevo endpoint `POST /api/vehiculos/:id/reservar` que reserva un vehículo `DISPONIBLE` para el usuario de la cabecera `X-Usuario-Id`.
- Crea una reserva `ACTIVA` con `creadaEn` = ahora y `expiraEn` = `creadaEn` + 10 min, y pasa el vehículo a `RESERVADO`.
- Responde 409 `VEHICULO_NO_DISPONIBLE` si el vehículo no está `DISPONIBLE` y 404 si no existe.
- Deja la validación como lista ordenada de validadores (`runRules`) para que US-13 a US-17 añadan R1, R3, R4 y R5 sin reescribir el endpoint.

Fuera de alcance: desbloquear (US-12), horario, usuario bloqueado, un préstamo activo, batería mínima (US-13 a US-17), caducidad por mantenimiento (US-18) y las pantallas (US-25).

## Capabilities

### New Capabilities
- `prestamos-reservas`: reserva de vehículos de 10 minutos y, más adelante, desbloqueo y devolución. US-11 solo aporta la reserva.

### Modified Capabilities

## Impact

- Código: `apps/api/src/routes/` (router nuevo montado en `routes/index.ts`) y `apps/api/src/domain/` (reglas de reserva).
- API: un endpoint nuevo bajo `/api`. Sin cambios en endpoints existentes.
- Datos: usa las tablas `vehiculos` y `reservas` de la base común; sin migraciones.
