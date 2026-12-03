# Proposal

## Why

Un USUARIO no debe poder coger un patinete casi sin batería para no quedarse tirado (historia US-17, issue #22, regla R5 de E2). La semilla ya incluye los casos límite P-017 (20 %) y P-018 (19 %).

## What Changes

- Nuevo validador R5 compartido por reservar y desbloquear: un PATINETE con batería inferior al 20 % responde 409 con code `BATERIA_INSUFICIENTE`.
- Una batería del 20 % exacto es suficiente.
- Las bicis, cuya batería es nula, no tienen límite.
- El validador se inserta en las dos listas ordenadas después de R2, dejando sitio para que US-15 (R3) y US-16 (R4) se inserten entre R2 y R5 sin romper el orden de la tabla R1..R6.

Fuera de alcance: R3, R4 y R6, la gestión de la batería al devolver (US-22) y el filtro de batería de E1.

## Capabilities

### New Capabilities

### Modified Capabilities
- `prestamos-reservas`: se añade el requisito de batería mínima; los requisitos existentes no cambian.

## Impact

- Código: un validador nuevo en `apps/api/src/domain/` y su inserción en `validadoresReservar` y `validadoresDesbloquear`.
- API: sin endpoints nuevos; reservar y desbloquear pueden responder el nuevo 409.
- Datos: sin migraciones. Los tests de US-11 a US-13 usan B-xxx y P-002/P-003 con batería alta y no se ven afectados.
