# Design

## Context

Las listas ordenadas actuales son `[dentroDeServicio, vehiculoDisponible, bateriaSuficiente]` en `domain/reservas.ts` y `[dentroDeServicio, vehiculoDesbloqueable, bateriaSuficiente]` en `domain/prestamos.ts`. Los validadores tienen la forma `(ctx, now) => DomainError | null` y no acceden a la base de datos; las funciones de dominio (`reservarVehiculo`, `desbloquearVehiculo`) leen los datos dentro de una transacción antes de ejecutar `runRules`. Ver proposal.md. Los tests unitarios existentes construyen los contextos a mano.

## Goals / Non-Goals

**Goals:**
- Un único validador R4 reutilizado por reservar y desbloquear, entre R2 y R5.
- No romper los tests unitarios existentes que construyen contextos a mano.

**Non-Goals:**
- R3 y R6, la devolución y la caducidad de reservas.

## Decisions

- Nuevo módulo `domain/actividad.ts` con la función que calcula la actividad del usuario: si tiene un préstamo `EN_CURSO` y el id de su reserva `ACTIVA` (si la tiene). El validador `sinPrestamoActivo` la consume desde el contexto.
- El contexto recibe un campo nuevo **opcional** `actividad?: { prestamoEnCurso: boolean; reservaActivaVehiculoId: string | null }` en `CtxReservar` y `CtxDesbloquear`. Opcional para que los tests unitarios que construyen contextos a mano sigan compilando y pasando; un contexto sin `actividad` se interpreta como «sin actividad». Alternativa descartada: campo obligatorio, que obligaría a modificar tests existentes.
- Regla: devuelve `PRESTAMO_ACTIVO` si hay préstamo en curso, o si hay una reserva activa sobre un vehículo distinto del vehículo objetivo. Al reservar, el vehículo objetivo nunca puede ser el de la reserva propia, porque R2 falla antes; al desbloquear, la reserva sobre el mismo vehículo no cuenta (PA-6).
- Posición: después de R2 y antes de R5 en las dos listas. Cuando se implemente US-15 (R3) se insertará entre R2 y R4.
- La actividad se calcula dentro de la misma transacción que el resto de lecturas, con SQL parametrizado.
- El 409 sale de `statusFor` por defecto.
- Suposición: una reserva `ACTIVA` ya caducada sigue contando hasta que US-18 la expire.
- Suposición: el `message` indica que el usuario ya tiene una reserva o un préstamo en curso; el texto no es contrato.

## Risks / Trade-offs

- [Reserva caducada que bloquea al usuario hasta que corra el mantenimiento] → Se resuelve en US-18; queda anotado como suposición.
- [Campo opcional que se olvida en un contexto nuevo] → Un test de integración por cada endpoint comprueba el rechazo real con la base de datos.
