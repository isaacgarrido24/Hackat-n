# Design

## Context

No existe aún el endpoint de mantenimiento (US-18 no está hecha) ni columna para el instante del exceso: `prestamos` tiene `inicio`, `fin`, `minutos` y `excedido`. Las rutas se registran en `apps/api/src/routes/index.ts` y el reloj es inyectable (`apps/api/src/clock.ts`). Ver proposal.md.

## Goals / Non-Goals

**Goals:**
- Endpoint de mantenimiento que marca excedidos, idempotente y dependiente solo del reloj.

**Non-Goals:**
- Caducar reservas (US-18), marcar al devolver (US-23), recargo y bloqueo (E3).

## Decisions

- Función de dominio `marcarExcedidos(db, now)` que hace `UPDATE` sobre préstamos `EN_CURSO` con `excedido = 0` y `now > inicio + 4 h`; devuelve los marcados. Ruta fina `POST /api/mantenimiento/ejecutar` que la llama.
- El instante de exceso NO se guarda: se deriva como `inicio + 4 h`, así es estable entre ejecuciones y no hay migración. E3 puede recalcularlo con el mismo criterio.
- Respuesta 200 con `{ marcados: [{ codigo, excesoDesde }] }`, con `excesoDesde` en ISO con offset de Madrid. Suposición propia: la épica no fija la forma de la respuesta. Una segunda ejecución devuelve `marcados` solo con los nuevos (vacío si no hay).
- Sin comprobación de rol (PA-9); solo la cabecera `X-Usuario-Id` general.
- Cuando se implemente US-18, añadirá la caducidad de reservas al mismo handler sin cambiar este contrato.

## Risks / Trade-offs

- [La forma de la respuesta es una suposición] → Se fija en el contrato y se confirma en G2.
- [Derivar el instante en vez de guardarlo] → E3 debe usar `inicio + 4 h`; se documenta en el contrato.
