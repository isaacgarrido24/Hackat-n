# Design

## Context

US-41 dejó `reportarIncidencia` buscando el vehículo con `SELECT id FROM vehiculos` solo para comprobar que existe, y US-42 añadió R1 antes de la transacción. `TIPO_NO_APLICABLE` ya está en la lista de 422 de `apps/api/src/domain/errors.ts`, así que no hace falta tocar el mapeo HTTP. La tabla `vehiculos` tiene la columna `tipo` (`BICI` o `PATINETE`) con la semilla de E1: 60 bicis y 20 patinetes, y P-018 es un patinete. Motivación y alcance: ver proposal.md.

## Goals / Non-Goals

**Goals:**
- Hacer de R2 una regla de dominio con código propio, sin alterar el resto del comportamiento de US-41 y US-42.

**Non-Goals:**
- R3 y R4 (US-44 y US-45), el estado del vehículo (US-46) y la pantalla web (US-57).
- Cambiar los códigos HTTP o el formato `{ code, message }` de la base común.

## Decisions

- **Dominio** (`apps/api/src/domain/incidencias.ts`): en `reportarIncidencia`, la consulta del vehículo pasa a `SELECT id, tipo FROM vehiculos WHERE id = ?`. Tras el 404, si `tipo === 'BATERIA'` y el vehículo no es `PATINETE`, lanza `DomainError('TIPO_NO_APLICABLE', ...)` antes de calcular el id e insertar. La comprobación va dentro de la transacción, que no escribe nada si lanza.
- **Ruta** (`apps/api/src/routes/incidencias.ts`): sin cambios. zod sigue validando solo la forma del `tipo`; `TIPO_NO_APLICABLE` lo calcula el dominio, porque depende del vehículo.
- **Orden de validación** (coherente con US-42): usuario presente → forma del `tipo` (zod, `VALIDACION`) → R1 (`DESCRIPCION_INVALIDA`) → existencia del vehículo (404) → R2 (`TIPO_NO_APLICABLE`). R2 va después del 404 porque necesita leer el vehículo.
- **Sin efectos si falla:** al lanzarse dentro de la transacción antes del `INSERT` no se escribe nada.
- **Alternativa descartada:** validar el tipo con zod. Se descarta porque zod no conoce el vehículo y produciría `VALIDACION`, y la épica pide el código propio.

## Risks / Trade-offs

- [US-44 y US-45 añaden más reglas y fijarán el orden entre ellas] → esta historia solo fija R2 después de R1 y del 404; el orden completo R1, R2, R3, R4 se decide en las siguientes (D-5 de las historias).
- [`BATERIA` sobre un tipo de vehículo futuro distinto de `BICI` y `PATINETE`] → hoy el esquema solo admite esos dos; se compara con `PATINETE` para que lo desconocido se rechace.

## Open Questions

Lo que E4 no fija. Cada pregunta lleva el valor por defecto que propone esta spec y el motivo; hay que confirmarlas en la puerta G2.

- **Q-1 · Orden de R2 frente a R1 y al 404 (D-5).** Propuesta: tipo (zod) → R1 → vehículo (404) → R2. Motivo: coherente con US-42; R2 necesita el vehículo, así que no puede ir antes del 404. Con una bici inexistente y `BATERIA` el resultado es 404; con una descripción inválida y `BATERIA` sobre bici, 422 `DESCRIPCION_INVALIDA`. La tabla de la épica ordena R1, R2, R3, R4, pero no cubre el 404.
- **Q-2 · Semilla.** Propuesta: los tests usan los vehículos de la semilla de E1, B-005 (bici) y P-018 (patinete con batería 19 %), tal como figuran en la historia. Motivo: la historia los fija. Se comprueba al escribir los tests que la semilla los tiene con ese tipo.
- **Q-3 · Texto del `message`.** Propuesta: «El tipo BATERIA solo se puede reportar sobre un patinete». Motivo: la épica fija el código, no el texto.
- **Q-4 · Estado del vehículo.** Propuesta: R2 se aplica sea cual sea el estado del vehículo (`DISPONIBLE`, `RESERVADO`, etc.), porque la épica no lo condiciona. Motivo: no inventar una excepción; el efecto del reporte sobre el estado llega en US-46.
