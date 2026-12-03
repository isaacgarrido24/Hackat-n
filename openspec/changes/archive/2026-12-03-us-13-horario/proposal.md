# Proposal

## Why

El servicio de BiciCampus solo funciona de 07:00 a 22:00 y el usuario debe saber por qué no puede coger un vehículo fuera de ese horario (historia US-13, issue #18, regla R1 de E2). Es la primera regla del orden de validación de E2, y se aplica tanto a reservar como a desbloquear.

## What Changes

- Nuevo validador R1 compartido: reservar y desbloquear responden 409 con code `FUERA_DE_SERVICIO` fuera del intervalo [07:00, 22:00) en Europe/Madrid, todos los días.
- A las 07:00:00 exactas se admite; a las 22:00:00 exactas ya no (PA-3).
- El validador pasa a ser el primero de las dos listas ordenadas (R1 antes que R2).
- La hora local se obtiene del reloj inyectable, convertida a Europe/Madrid, de modo que respete el cambio horario de invierno y verano.

Fuera de alcance: R3 a R6 (US-15 a US-18) y la devolución, que no tiene restricción horaria.

## Capabilities

### New Capabilities

### Modified Capabilities
- `prestamos-reservas`: se añade el requisito de horario de servicio; los requisitos existentes no cambian.

## Impact

- Código: un validador nuevo en `apps/api/src/domain/` y su inserción al principio de `validadoresReservar` y `validadoresDesbloquear`.
- API: sin endpoints nuevos; `POST /api/vehiculos/:id/reservar` y `/desbloquear` pueden responder el nuevo 409.
- Datos: sin migraciones. Los tests existentes de US-11 y US-12 usan 09:10 y no se ven afectados.
