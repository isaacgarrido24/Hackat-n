# Design

## Context

Cálculo de tarifas de E3 R1. La devolución (E2 R10, US-20) no está en main; este change es solo dominio. Estilo de dominio existente: funciones puras en `apps/api/src/domain/` (ver `bonos.ts`).

## Goals / Non-Goals

**Goals:** tarifa estándar (`bono = null`) de BICI y PATINETE en céntimos enteros, con tests de dominio por criterio.

**Non-Goals:** endpoint, cambios en la devolución, redondeo de segundos (es de E2), bonos, tope diario, recargo.

## Decisions

### Interfaz pública (acordada con E2) — `apps/api/src/domain/tarifas.ts`

```ts
calcularImporte(p: {
  tipo: 'BICI' | 'PATINETE';
  minutos: number;              // YA redondeado hacia arriba por E2; no se redondea aquí
  bono: 'BASICO' | 'PLUS' | null;
}): number                      // céntimos enteros, tarifa tras el bono y sin tope
```

- Bici: `minutos <= 30 → 0`; si no, `50 * ceil((minutos - 30) / 15)`.
- Patinete: `50 + 15 * minutos`.
- En este change solo se soporta `bono = null`. Con bono distinto de null la función no está definida aún (lo implementa US-33); queda sin implementar y no se prueba.

### Previstas, NO implementadas en este change

- Lógica de bono en `calcularImporte` (US-33): BASICO/PLUS en bici 60 min gratis; PLUS en patinete 50 % con `.5` hacia arriba.
- `bonoVigente(bonos, inicio)` (US-33).
- `calcularCargo({ tipo, minutos, bono, pagadoHoyCent, excedido }) -> { importeCent, recargoCent, bonoAplicado }` (US-34, US-35).

Alternativa descartada: redondear segundos dentro de tarifas; se descarta por contrato con E2.

## Risks / Trade-offs

- Contrato con E2 aún sin código en main → la firma está fijada aquí; cambiarla requiere acuerdo con PC2.
- `bono` ≠ null no cubierto → se completa en US-33.
