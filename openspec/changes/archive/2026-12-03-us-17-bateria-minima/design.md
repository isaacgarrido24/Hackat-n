# Design

## Context

Tras US-11 a US-13 las dos listas ordenadas son `[dentroDeServicio, vehiculoDisponible]` en `validadoresReservar` y `[dentroDeServicio, vehiculoDesbloqueable]` en `validadoresDesbloquear`. Ver proposal.md. El contexto de ambas incluye el `vehiculo` con `tipo` y `bateria` (`number | null`). En la semilla, P-001 a P-016 tienen de 100 a 40 %, P-017 tiene 20 %, P-018 19 %, P-019 10 % y P-020 5 %; las bicis tienen batería nula.

## Goals / Non-Goals

**Goals:**
- Un único validador R5 reutilizado por reservar y desbloquear.

**Non-Goals:**
- R3, R4 y R6, y la reducción de batería al devolver.

## Decisions

- Nuevo validador `bateriaSuficiente` en un módulo propio de dominio, genérico sobre cualquier contexto que tenga `vehiculo` (tipo estructural `{ vehiculo: VehiculoFila }`), para servir a las dos listas.
- Constante `BATERIA_MINIMA = 20`; regla: si `tipo === 'PATINETE'` y `bateria < 20` (o es nula) devuelve `BATERIA_INSUFICIENTE`.
- Posición: inmediatamente después de R2 en las dos listas. Cuando se implementen US-15 (R3) y US-16 (R4) se insertarán entre R2 y R5, y US-19 comprobará el orden completo.
- El código HTTP 409 sale de `statusFor` por defecto, sin mapeo nuevo.
- Suposición: el `message` incluye el porcentaje actual y el mínimo (por ejemplo «Batería 19 %, mínimo 20 %»); el texto no es contrato.
- Suposición: un patinete con batería nula (dato inconsistente) se trata como insuficiente.

## Risks / Trade-offs

- [Un test existente con un patinete de batería baja dejaría de funcionar] → Los tests de US-11 a US-13 usan B-xxx y P-002/P-003; se comprueba con la suite completa.
- [El orden R2 antes que R5 mientras no existan R3 y R4] → El orden final lo fija y verifica US-19.
