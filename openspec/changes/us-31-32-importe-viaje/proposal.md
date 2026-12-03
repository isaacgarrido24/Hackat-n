# Proposal

## Why

E3 R1 exige calcular el importe de un viaje al devolver el vehículo (E2 R10). Hace falta la tarifa estándar de BICI y PATINETE como lógica de dominio pura, para que la devolución de E2 (US-20) la invoque después. US-31 (#33) y US-32 (#34).

## What Changes

- Nuevo módulo de dominio `apps/api/src/domain/tarifas.ts` con `calcularImporte` (funciones puras, céntimos enteros).
- Solo tarifa estándar (`bono = null`). Sin endpoint y sin cambios en la devolución (acordado con PC2: US-20 de E2 llamará a estas funciones).
- La lógica de bono (US-33), `bonoVigente` (US-33) y `calcularCargo` (US-34, US-35) quedan declaradas como previstas en design.md, sin implementar.

## Capabilities

### New Capabilities
- `calculo-tarifas`: importe estándar de un viaje en céntimos según tipo de vehículo y minutos ya redondeados.

### Modified Capabilities

## Impact

- Código: `apps/api/src/domain/tarifas.ts` (nuevo) y su test de dominio.
- Sin cambios de API, esquema de datos ni de la devolución de E2.
- Dependencia: E2 R10 (US-20) no está en main; no bloquea este change.
