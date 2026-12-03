# Design

## Context

`devolverVehiculo` (`apps/api/src/domain/prestamos.ts`) calcula `minutos` y devuelve `excedido: false` fijo. `apps/api/src/domain/mantenimiento.ts` ya exporta `LIMITE_PRESTAMO_MS` (4 h) e `isoMadrid` (US-24). La fila `prestamos` ya trae `excedido`. Ver proposal.md.

## Goals / Non-Goals

**Goals:**
- Marcar el exceso al devolver con el mismo criterio que el mantenimiento.

**Non-Goals:**
- Recargo, penalización e importe (E3).

## Decisions

- `excedido = prestamo.excedido === 1 || now - inicio > LIMITE_PRESTAMO_MS`, comparación estricta, dentro de la transacción de `devolverVehiculo` y en el mismo `UPDATE` del préstamo.
- `excesoDesde = isoMadrid(inicio + LIMITE_PRESTAMO_MS)` si está excedido, `null` si no. Mismo cálculo y formato que el mantenimiento; no se guarda.
- Suposición: el campo nuevo se llama `excesoDesde` y va en `prestamo` de la respuesta, igual que en la respuesta del mantenimiento; la épica no fija el nombre.
- Los validadores y el resto de la devolución no cambian.

## Risks / Trade-offs

- [Cambia la forma de la respuesta: nuevo campo `excesoDesde`] → Es un añadido, no rompe los consumidores; se documenta en el contrato.
- [Los tests de devolución anteriores esperan `excedido` false] → Todos son préstamos cortos; se comprueba con la suite completa.
