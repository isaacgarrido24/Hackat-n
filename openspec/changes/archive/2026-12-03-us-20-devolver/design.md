# Design

## Context

Existen reservar y desbloquear (`apps/api/src/domain/reservas.ts`, `prestamos.ts`) con listas ordenadas de validadores y `runRules`. No hay devolución. `prestamos` tiene `fin`, `minutos`, `estacion_destino_id`, `estado` y `excedido`; `vehiculos` tiene `estacion_id` y `estado`. El desbloqueo no vacía `estacion_id` del vehículo. Ver proposal.md.

## Goals / Non-Goals

**Goals:**
- Devolución transaccional, con la misma forma de respuesta que desbloquear (PA-8).

**Non-Goals:**
- R7, R8 y R9 (US-21), batería (US-22), exceso (US-23), importe (E3).

## Decisions

- Función `devolverVehiculo(db, now, prestamoId, usuarioId, estacionId)` en el dominio, dentro de `db.transaction`. Orden: préstamo inexistente (404 `NO_ENCONTRADO`), luego `PRESTAMO_YA_FINALIZADO`, luego la lista `validadoresDevolver` (vacía), y por último la escritura.
- `validadoresDevolver` queda vacía y exportada: US-21 inserta R7, R8 y R9 en ese orden sin tocar el resto.
- `minutos = Math.ceil((fin - inicio) / 60000)` con `fin = now()`.
- La ruta exige la cabecera `X-Usuario-Id` y `estacionId` en el cuerpo; si falta, 422 `VALIDACION`, como el resto de la API.
- La respuesta es `{ vehiculo: { id, tipo, estacionId, estado, bateria }, prestamo: { codigo, vehiculoId, usuarioId, estacionOrigenId, estacionDestinoId, inicio, fin, minutos, estado, excedido } }`, con la forma del desbloqueo.
- `PRESTAMO_YA_FINALIZADO` es un código nuevo fuera del contrato de la épica (propuesta de la historia): necesita confirmación de una persona en G2. Sale 409 por el mapeo por defecto de `statusFor`.
- `excedido` y el importe no se tocan en esta historia: US-23 y E3.

## Risks / Trade-offs

- [Hasta US-21 nada comprueba el titular ni la estación: otro usuario podría devolver un préstamo ajeno, y una estación inexistente rompería la clave foránea con un error 500] → US-20 y US-21 deben fusionarse seguidas; los tests de US-20 usan solo el titular y estaciones de la semilla.
- [El importe queda en 0 al finalizar] → Lo calcula E3 con los `minutos` en una historia posterior.
