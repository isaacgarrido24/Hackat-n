# Design

## Context

R2 ya está implementado: `vehiculoDisponible` (reservar) y `vehiculoDesbloqueable` (desbloquear) son el segundo validador de `validadoresReservar` y `validadoresDesbloquear`, y devuelven `VEHICULO_NO_DISPONIBLE` (409 por defecto). Ver proposal.md.

## Goals / Non-Goals

**Goals:**
- Cubrir con tests de API los cuatro criterios de US-14.

**Non-Goals:**
- Cambiar validadores, orden de reglas o códigos de error; gestionar `AVERIADO` (E4).

## Decisions

- Sin código de producción nuevo: la historia se cierra con tests de integración en `apps/api/src/routes/`, uno por criterio (CA1 a CA4).
- B-060 (`AVERIADO`) se usa tal cual de la semilla; B-001 `EN_USO` por u1 y P-002 `RESERVADO` por u1 con reserva `ACTIVA` los prepara el test sobre la base en memoria.
- Reloj de tests: martes 2026-12-01 09:10 Europe/Madrid (dentro del horario, para que R1 no interfiera).

## Risks / Trade-offs

- [Los tests pasan en verde desde el principio, sin fase roja real] → Es esperado porque R2 ya existe; el valor es la cobertura y la trazabilidad. Si algún test falla, se trata como defecto de US-11/US-12 y se corrige el mínimo.
