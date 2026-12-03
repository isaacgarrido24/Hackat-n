# Proposal

## Why

La batería de un patinete debe reflejar el uso del viaje para que el siguiente usuario vea el nivel real (historia US-22, issue #27, regla R11 de E2). Hoy la devolución deja la batería como estaba.

## What Changes

- Al devolver un patinete, su batería baja `⌊minutos / 3⌋` puntos, con mínimo 0, usando los `minutos` del préstamo ya redondeados hacia arriba (US-20).
- Menos de 3 minutos no gasta batería.
- Una bici no cambia: su batería sigue siendo nula.
- La respuesta de devolver muestra la batería ya actualizada en el vehículo.

Fuera de alcance: exceso de 4 h (US-23), importe (E3) y la validación de batería mínima al reservar y desbloquear (US-17).

## Capabilities

### New Capabilities

### Modified Capabilities
- `prestamos-reservas`: se añade el descuento de batería al devolver.

## Impact

- Código: función pura de descuento de batería y su uso dentro de `devolverVehiculo`, en la misma transacción.
- API: sin endpoints nuevos; cambia el valor de `vehiculo.bateria` en la respuesta de devolver.
- Datos: sin migraciones; se actualiza `vehiculos.bateria`.
- Dependencia: parte de la rama de US-21 (PR #83), que parte de US-20 (PR #79).
