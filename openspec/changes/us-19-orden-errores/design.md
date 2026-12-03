# Design

## Context

Las listas ordenadas ya existen: `validadoresReservar` es `[dentroDeServicio, vehiculoDisponible, usuarioNoBloqueado, sinPrestamoActivo, bateriaSuficiente]` y `validadoresDesbloquear` añade `reservaNoCaducada` al final (US-18). `runRules` devuelve el primer error. El bloqueo se declara con el puerto `BloqueoUsuarios` de US-15. Ver proposal.md.

## Goals / Non-Goals

**Goals:**
- Fijar el orden R1 a R6 con tests de combinación sobre la API.

**Non-Goals:**
- Cambiar validadores, códigos de error o el orden de la devolución.

## Decisions

- Sin código de producción nuevo: la historia se cierra con tests de integración en `apps/api/src/routes/`, uno por criterio (CA1 a CA6).
- El bloqueo de u3 (CA4) se declara inyectando un puerto de bloqueos en `makeTestApp`, como hacen los tests de US-15. La reserva caducada (CA5, CA6) se prepara con SQL parametrizado, y el reloj se inyecta.
- La nota de la historia se mantiene: R5 antes que R6 no se puede provocar con dos fallos reales y queda fijado por la posición de R6 en último lugar (ya comprobado por un test de US-18).

## Risks / Trade-offs

- [Los tests pasarán en verde desde el principio, sin fase roja real] → Es esperado porque el orden ya está implementado; el valor es la cobertura. Si alguno falla, es un defecto de orden y se corrige el mínimo.
