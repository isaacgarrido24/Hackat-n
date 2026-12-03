# Design

## Context

Completa el contrato acordado con E2 (`calcularImporte`, `bonoVigente`). Solo dominio, funciones puras en `apps/api/src/domain/`. Nota: `decisiones.md` no recoge aún este contrato; la fuente es el design de US-31/32 y el encargo de US-33.

## Goals / Non-Goals

**Goals:** bono en `calcularImporte`; `bonoVigente`; tests por CA1–CA7 a nivel de dominio.
**Non-Goals:** endpoint, devolución, redondeo de segundos, tope diario, recargo, `calcularCargo`.

## Decisions

```ts
calcularImporte({ tipo, minutos, bono: 'BASICO'|'PLUS'|null }): number
bonoVigente(bonos: { tipo: 'BONO_BASICO'|'BONO_PLUS'; desde: string; hasta: string }[], inicio: Date): 'BASICO'|'PLUS'|null
```

- BICI con bono (BASICO o PLUS): `minutos <= 60 → 0`; si no `50 * ceil((minutos - 60) / 15)`.
- PATINETE con BASICO o null: `50 + 15 * minutos`. Con PLUS: ese importe × 50 %, redondeado al entero con `.5` hacia arriba: `Math.floor((base + 1) / 2)` (enteros, sin coma flotante).
- `bonoVigente`: día = `hoyMadrid(inicio)`; vigente si `desde <= día <= hasta` (comparación de cadenas YYYY-MM-DD). Los bonos no se solapan (US-37), así que como mucho uno es vigente; si hubiera varios, se devuelve el primero encontrado.
- Se reutiliza `hoyMadrid` de `bonos.ts` (no se duplica).
- Mapeo `BONO_BASICO → 'BASICO'`, `BONO_PLUS → 'PLUS'`.

## Risks / Trade-offs

- Si dos bonos coincidieran (no posible por `BONO_YA_ACTIVO`) el resultado dependería del orden; se documenta, no se resuelve.
