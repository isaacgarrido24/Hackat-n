# Proposal

## Why

E3 R2: al devolver, se aplica el bono que el usuario tenía vigente al INICIAR el préstamo. La devolución de E2 (US-20) llamará a estas funciones de dominio. US-33 (#35); depende de US-31/32 (tarifas) y US-37 (bonos).

## What Changes

- `calcularImporte` admite `bono` `'BASICO' | 'PLUS'` (hoy lanza error): BICI con cualquier bono, 60 min gratis; PATINETE con PLUS, 50 % redondeado al céntimo con `.5` hacia arriba; PATINETE con BASICO sin cambios.
- Nueva función pura `bonoVigente(bonos, inicio)` en `apps/api/src/domain/tarifas.ts`, que reutiliza `hoyMadrid` de `bonos.ts`.
- Solo dominio: sin endpoint, sin cambios en devolución ni esquema. `calcularCargo` (US-34/35) sigue sin implementar.

## Capabilities

### New Capabilities

### Modified Capabilities
- `calculo-tarifas`: añade tarifa con bono y selección del bono vigente al inicio.

## Impact

- Código: `apps/api/src/domain/tarifas.ts` (y export de `hoyMadrid` si hiciera falta, ya exportado) y su test de dominio.
- Sin cambios de API ni de esquema. Los tests de US-31/32 deben seguir en verde.
