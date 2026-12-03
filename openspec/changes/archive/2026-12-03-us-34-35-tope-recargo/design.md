# Design

## Context

Amplía el contrato con E2 (`calcularImporte`, `bonoVigente`) con `calcularCargo` y `pagadoEnDia`. Solo dominio, funciones puras en `apps/api/src/domain/tarifas.ts`.

## Goals / Non-Goals

**Goals:** tope diario, recargo, suma de lo pagado en el día; tests por criterio (US-34 CA1–CA5, US-35 CA1–CA3).
**Non-Goals:** endpoint, devolución, decidir `excedido`, bloqueo (US-36), P3 (viaje no cobrado de E4 R7).

## Decisions

```ts
calcularCargo(p: { tipo; minutos; bono; pagadoHoyCent: number; excedido: boolean }):
  { importeCent: number; recargoCent: number; bonoAplicado: 'BASICO'|'PLUS'|null }
pagadoEnDia(prestamos: { fin: Date | string; importeCent: number }[], fin: Date): number
```

- `importeCent = Math.min(calcularImporte({tipo, minutos, bono}), Math.max(0, 600 - pagadoHoyCent))`: bono primero, tope después.
- `recargoCent = excedido ? 500 : 0`, aparte del tope. `bonoAplicado = bono`.
- `pagadoEnDia`: día = `hoyMadrid(new Date(fin))`; suma `importeCent` de los préstamos con el mismo día. `importeCent` ya excluye el recargo.
- Constantes `TOPE_DIARIO_CENT = 600` y `RECARGO_EXCESO_CENT = 500` en el módulo.
- Se reutiliza `hoyMadrid` de `bonos.ts`.

## Risks / Trade-offs

- P3 sigue abierta: no se decide si un viaje no cobrado cuenta para el tope; `pagadoEnDia` suma lo que reciba, y quien la llame decide qué préstamos pasar.
- Un viaje con importe 0 por tope suma 0, así que no altera el cómputo.
