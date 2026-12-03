# Design

## Context

`devolverVehiculo` (`apps/api/src/domain/prestamos.ts`) ya calcula `minutos = ceil(ms / 60000)` y deja el vehículo `DISPONIBLE` en la estación de destino, devolviendo la batería tal cual. `vehiculos.bateria` es `INTEGER` y nula para las bicis. Ver proposal.md.

## Goals / Non-Goals

**Goals:**
- Descuento de batería por minutos, atómico con la devolución.

**Non-Goals:**
- Exceso de 4 h, importe y batería mínima al reservar.

## Decisions

- Función pura `bateriaTrasViaje(tipo, bateria, minutos)` en `apps/api/src/domain/bateria.ts`: si no es `PATINETE` o la batería es nula, devuelve la batería sin cambios; si no, `Math.max(0, bateria - Math.floor(minutos / 3))`.
- `devolverVehiculo` la llama con los `minutos` ya calculados y escribe la batería en el mismo `UPDATE` del vehículo, dentro de la transacción. La respuesta devuelve ese valor.
- Suposición: `minutos` es el valor redondeado hacia arriba de US-20 (09:10:00 a 09:12:30 son 3 min y gastan 1 punto). R11 habla de «minutos» y es el único valor que existe.
- Suposición: un patinete con batería nula (dato inconsistente) queda nulo.

## Risks / Trade-offs

- [Un test de US-20 podría comprobar que la batería no cambia con un patinete] → Se ejecuta la suite completa; los tests de US-20 usan B-001, que es una bici.
- [Redondeo hacia arriba de los minutos puede gastar un punto más] → Es la lectura literal de R11 con `minutos` ya definido; se documenta en el contrato.
