# Proposal

## Why

Un GESTOR quiere detectar abusos cuanto antes: los préstamos que superan 4 h deben quedar marcados como excedidos aunque el usuario no haya devuelto (historia US-24, issue #29, regla R12 de E2, decisiones PA-2 y PA-9). E3 usará `excedido` y su instante para recargo y bloqueo.

## What Changes

- Nuevo endpoint `POST /api/mantenimiento/ejecutar`, sin cron y sin restricción de rol (PA-9): cualquier usuario con `X-Usuario-Id` válido puede lanzarlo. Usa el reloj inyectable.
- Marca `excedido = true` en los préstamos `EN_CURSO` cuya duración supera 4 h estrictas (ahora > inicio + 4 h). Exactamente 4 h no se marca.
- El préstamo sigue `EN_CURSO`. Repetir la ejecución no duplica efectos.
- El instante desde el que cuenta como excedido es `inicio + 4 h`, no el momento del marcado (PA-2). Se expone en la respuesta del endpoint.

Fuera de alcance: marcar al devolver (US-23), caducar reservas en el mismo endpoint (US-18), recargo y bloqueo (E3).

## Capabilities

### New Capabilities

### Modified Capabilities
- `prestamos-reservas`: se añade el proceso de mantenimiento que marca préstamos excedidos.

## Impact

- Código: nueva ruta y función de dominio para marcar excedidos en `apps/api/src/`.
- API: endpoint nuevo. US-18 reutilizará este mismo endpoint para caducar reservas, sin cambiar este contrato.
- Datos: sin migraciones; se usa la columna `excedido` existente.
