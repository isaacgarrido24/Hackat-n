# Proposal

## Why

La devolución de US-20 no comprueba nada: cualquier usuario puede finalizar el préstamo de otro, una estación inexistente da un error 500 y se puede devolver a una estación inactiva o llena (historia US-21, issue #26, reglas R7, R8 y R9 de E2, decisión PA-4). US-21 cierra ese hueco.

## What Changes

- R7: solo el titular puede devolver; otro usuario recibe 409 `NO_ES_TITULAR`.
- R8: la estación debe existir y estar activa; si no, 409 `ESTACION_NO_OPERATIVA` (también para una estación inexistente, PA-4).
- R9: la estación debe tener al menos un dock libre; si no, 409 `ESTACION_LLENA`. Docks libres = capacidad menos los vehículos `DISPONIBLE`, `RESERVADO` y `AVERIADO` presentes en la estación (E1 R2); los `EN_USO` no cuentan.
- Las tres reglas se insertan en `validadoresDevolver` en el orden R7, R8, R9, de modo que gana la primera incumplida.
- Cuando se rechaza, no cambia nada: ni el préstamo ni el vehículo.

Fuera de alcance: batería (US-22), exceso (US-23), importe (E3) y la visualización de docks libres de E1.

## Capabilities

### New Capabilities

### Modified Capabilities
- `prestamos-reservas`: se añaden las validaciones de la devolución.

## Impact

- Código: tres validadores nuevos y un cálculo de docks libres en el dominio; `devolverVehiculo` amplía el contexto de las reglas con la estación y su ocupación.
- API: sin endpoints nuevos; devolver puede responder tres 409 nuevos.
- Datos: sin migraciones.
- Dependencia: parte de la rama de US-20 (PR #79, borrador). Deben fusionarse seguidas.
