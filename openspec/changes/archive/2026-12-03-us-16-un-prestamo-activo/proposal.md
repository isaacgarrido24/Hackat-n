# Proposal

## Why

Para que haya vehículos para toda la comunidad, un usuario no puede tener dos vehículos a la vez (historia US-16, issue #21, regla R4 de E2, caso «Doble» de la épica). Hoy un usuario con un préstamo en curso puede reservar o desbloquear otro vehículo.

## What Changes

- Nuevo validador R4 compartido: reservar y desbloquear responden 409 con code `PRESTAMO_ACTIVO` si el usuario ya tiene un préstamo `EN_CURSO` o una reserva `ACTIVA` sobre otro vehículo.
- La reserva activa propia sobre el mismo vehículo no cuenta al desbloquear (PA-6).
- Un préstamo `FINALIZADO` no cuenta, y otros usuarios no se ven afectados.
- El validador se inserta en las dos listas ordenadas después de R2 y antes de R5: orden R1, R2, R4, R5. R3 (US-15) se insertará después entre R2 y R4.

Fuera de alcance: R3 y R6, y la devolución, que es lo que finaliza los préstamos (US-20).

## Capabilities

### New Capabilities

### Modified Capabilities
- `prestamos-reservas`: se añade el requisito de una sola reserva o préstamo en curso por usuario; los requisitos existentes no cambian.

## Impact

- Código: un validador nuevo en `apps/api/src/domain/`, su inserción en `validadoresReservar` y `validadoresDesbloquear`, y el cálculo de la actividad del usuario en `reservarVehiculo` y `desbloquearVehiculo` antes de ejecutar las reglas.
- API: sin endpoints nuevos; reservar y desbloquear pueden responder el nuevo 409.
- Datos: sin migraciones. La semilla de u3 trae préstamos `FINALIZADOS` (BC-SD01 y BC-SD02), que no cuentan.
