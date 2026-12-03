# Proposal

## Why

E3 R3 y R4: lo cobrado en tarifas por día natural no supera 600 c, y el préstamo `excedido` suma un recargo de 500 c aparte del tope. La devolución de E2 (US-20) llamará a estas funciones de dominio. US-34 (#36) y US-35 (#37); dependen de US-31/32/33 (ya en `main`).

## What Changes

- Nueva función pura `calcularCargo({ tipo, minutos, bono, pagadoHoyCent, excedido })` → `{ importeCent, recargoCent, bonoAplicado }` en `apps/api/src/domain/tarifas.ts`. `importeCent = min(calcularImporte(...), max(0, 600 - pagadoHoyCent))` (primero bono, después tope); `recargoCent = 500` si `excedido`, si no 0; `bonoAplicado` = el bono recibido.
- Nueva función pura `pagadoEnDia(prestamos, fin)`: suma `importeCent` (sin recargo) de los préstamos cuyo `fin` cae el mismo día natural en Europe/Madrid que `fin`; reutiliza `hoyMadrid` de `bonos.ts`.
- Solo dominio: sin endpoint, sin cambios en devolución ni esquema. `excedido` lo calcula E2 (R12).

## Capabilities

### New Capabilities

### Modified Capabilities
- `calculo-tarifas`: añade tope diario, recargo por exceso y suma de lo pagado en el día de la devolución.

## Impact

- Código: `apps/api/src/domain/tarifas.ts` y su test de dominio.
- Sin cambios de API ni de esquema. Los tests de US-31/32/33 deben seguir en verde.
- Fuera de alcance: P3 (si un viaje no cobrado de E4 R7 cuenta para el tope) y el bloqueo por excesos (US-36).
