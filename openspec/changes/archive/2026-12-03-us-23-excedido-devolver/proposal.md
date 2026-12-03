# Proposal

## Why

E3 aplica recargo y penalización a los préstamos de más de 4 h, y necesita que la devolución los marque como excedidos (historia US-23, issue #28, regla R12 de E2, decisión PA-2). Hoy `devolver` deja siempre `excedido = false`; solo el mantenimiento (US-24) marca los préstamos en curso.

## What Changes

- Al devolver, el préstamo queda `excedido = true` si su duración supera 4 h estrictas (ahora > inicio + 4 h); exactamente 4 h no es exceso y un segundo más sí.
- Si el mantenimiento ya lo había marcado como excedido, sigue excedido al devolver.
- La respuesta incluye `excesoDesde` en el préstamo: el instante `inicio + 4 h` (ISO con offset de Madrid) si está excedido, y `null` si no (PA-2).
- Los `minutos` siguen siendo los de US-20, redondeados hacia arriba (4 h 20 min son 260).

Fuera de alcance: recargo, penalización e importe (E3) y el marcado desde mantenimiento (US-24, ya en `main`).

## Capabilities

### New Capabilities

### Modified Capabilities
- `prestamos-reservas`: la devolución marca el exceso de 4 h.

## Impact

- Código: `devolverVehiculo` calcula el exceso con el límite de `mantenimiento.ts` y escribe `excedido` en el mismo `UPDATE` del préstamo.
- API: la respuesta de devolver añade `prestamo.excesoDesde`; `excedido` pasa a ser real.
- Datos: sin migraciones; usa la columna `excedido`.
