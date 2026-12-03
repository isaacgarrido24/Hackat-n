# Design

## Context

`reservas` tiene `estado` (`ACTIVA`, `CONSUMIDA`) y `expira_en`; el desbloqueo consume la reserva activa del usuario. `validadoresDesbloquear` es `[dentroDeServicio, vehiculoDesbloqueable, usuarioNoBloqueado, sinPrestamoActivo, bateriaSuficiente]` y su contexto (`CtxDesbloquear`) ya trae `reservaActiva`. `apps/api/src/routes/mantenimiento.ts` responde `{ marcados }` (US-24). Ver proposal.md.

## Goals / Non-Goals

**Goals:**
- Caducar reservas desde el mantenimiento y rechazar con R6 el desbloqueo tardío.

**Non-Goals:**
- Orden completo R1..R6 (US-19) y cambios en R4.

## Decisions

- `caducarReservas(db, now)` en `apps/api/src/domain/mantenimiento.ts`, en una transacción: `UPDATE reservas SET estado='CADUCADA'` para las `ACTIVA` con `expira_en <= now` y `UPDATE vehiculos SET estado='DISPONIBLE'` solo si el vehículo sigue `RESERVADO`. Devuelve `[{ id, vehiculoId, expiraEn }]`. Comparación en milisegundos, sin cadenas.
- El handler responde `{ marcados, caducadas }`: el campo existente no cambia.
- Validador `reservaNoCaducada` (R6), último en `validadoresDesbloquear`. El contexto añade `ultimaReserva` (la reserva más reciente del usuario sobre el vehículo por `creada_en`, o `null`) que `desbloquearVehiculo` consulta antes de `runRules`. Caducada si `estado = 'CADUCADA'` o (`'ACTIVA'` y `ahora >= expira_en`); una `CONSUMIDA` no cuenta.
- Sin efectos secundarios en el rechazo: la reserva `ACTIVA` vencida se caduca solo con el mantenimiento. Mientras tanto el vehículo sigue `RESERVADO`.
- El usuario con la última reserva caducada debe reservar de nuevo; es lo que pide la historia.
- Suposición: si no hay reserva previa del usuario sobre el vehículo, R6 no se aplica (desbloqueo directo sigue siendo válido).

## Risks / Trade-offs

- [R4 sigue contando la reserva vencida como activa hasta el mantenimiento] → Es coherente con el CA4 de la historia; queda como límite conocido.
- [Un usuario con la última reserva caducada no puede desbloquear directo hasta reservar de nuevo] → Es el comportamiento pedido (PA-1); se documenta en el contrato.
