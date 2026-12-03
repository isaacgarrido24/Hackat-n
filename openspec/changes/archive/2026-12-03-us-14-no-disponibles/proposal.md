# Proposal

## Why

Un USUARIO debe saber que un vehículo no está disponible (averiado, en uso o ya reservado) para no intentar coger uno que no puede (historia US-14, issue #19, regla R2 de E2). El validador R2 ya existe desde US-11 y US-12; falta fijar con escenarios y tests los casos concretos de la historia.

## What Changes

- Se fijan como requisitos verificables los casos de R2: vehículo `AVERIADO` o `EN_USO` rechazado al desbloquear y al reservar con 409 `VEHICULO_NO_DISPONIBLE`.
- Reservar un vehículo ya `RESERVADO` por el propio usuario también da 409 `VEHICULO_NO_DISPONIBLE`.
- Desbloquear la reserva propia activa sigue siendo válido (201).
- No se espera cambio de código de producción: los tests deben pasar con `vehiculoDisponible` y `vehiculoDesbloqueable`. Si alguno falla, se corrige el código mínimo.

Fuera de alcance: la gestión del estado `AVERIADO` (E4) y el resto de reglas R1, R3 a R6.

## Capabilities

### New Capabilities

### Modified Capabilities
- `prestamos-reservas`: se añaden escenarios de R2 por estado; los requisitos existentes no cambian.

## Impact

- Código: ninguno previsto; solo tests en `apps/api/src/routes/`.
- API: sin endpoints nuevos ni códigos nuevos.
- Datos: B-060 está `AVERIADO` en la semilla; los casos `EN_USO` y `RESERVADO` los prepara el test.
