# Design

## Context

US-41 dejó el endpoint `POST /api/vehiculos/:id/incidencias` con zod validando la forma completa del cuerpo (`tipo` entre los seis valores, `descripcion: z.string()`) y el dominio `reportarIncidencia` sin comprobar la longitud. Su design (archivado) ya anunció que US-42 la añadiría con su propio código. `DESCRIPCION_INVALIDA` ya está en la lista de 422 de `apps/api/src/domain/errors.ts`, así que no hace falta tocar el mapeo HTTP. Los tests existentes de US-41 usan siempre descripciones válidas de 5 a 200 caracteres. Motivación y alcance: ver proposal.md.

## Goals / Non-Goals

**Goals:**
- Hacer de R1 una regla de dominio con código propio, sin alterar el resto del comportamiento de US-41.

**Non-Goals:**
- R2 a R4 (US-43 a US-45), el estado del vehículo (US-46) y la pantalla web (US-57).
- Cambiar los códigos HTTP o el formato `{ code, message }` de la base común.

## Decisions

- **Dominio** (`apps/api/src/domain/incidencias.ts`): nueva función pura `validarDescripcion(descripcion: unknown): string` que devuelve la descripción normalizada o lanza `DomainError('DESCRIPCION_INVALIDA', ...)`. Constantes `DESCRIPCION_MIN = 5` y `DESCRIPCION_MAX = 200`. `reportarIncidencia` la llama antes de abrir la transacción y de buscar el vehículo, y recibe `descripcion` como `unknown`.
- **Ruta** (`apps/api/src/routes/incidencias.ts`): el esquema zod pasa a validar solo `tipo`; `descripcion` se declara `z.unknown()` y se entrega tal cual al dominio. Así su ausencia llega como `undefined` y da `DESCRIPCION_INVALIDA` en lugar de `VALIDACION`.
- **Orden de validación** (coherente con Q-5 de US-41): usuario presente → forma del `tipo` (zod, `VALIDACION`) → R1 (`DESCRIPCION_INVALIDA`) → existencia del vehículo (404). Con un vehículo inexistente y una descripción inválida el resultado es 422, no 404.
- **Sin efectos si falla:** al lanzarse antes de la transacción no se escribe nada.
- **Alternativa descartada:** validar la longitud con zod (`.min(5).max(200)`). Se descarta porque zod produce `VALIDACION`, y la épica y la base común piden el código propio calculado por el dominio.

## Risks / Trade-offs

- [US-43 a US-45 añaden más reglas y fijarán el orden entre ellas] → esta historia solo fija R1 antes del 404 y después de la forma del `tipo`; el orden entre R1, R2, R3 y R4 se decide en las siguientes (D-5 de las historias).
- [Cambiar `descripcion` a `unknown` en la firma del dominio afecta a quien lo llame] → hoy solo lo llama el router de incidencias; los tests del dominio de US-41 pasan cadenas válidas.

## Open Questions

Lo que E4 no fija. Cada pregunta lleva el valor por defecto que propone esta spec y el motivo; hay que confirmarlas en la puerta G2.

- **Q-1 · Descripción de solo espacios y recorte (D-6).** Propuesta: se recorta con `trim()` antes de contar y se guarda el texto recortado; una descripción de solo espacios queda con 0 caracteres y se rechaza. Motivo: la épica dice «obligatoria», y una descripción de espacios no avisa de nada.
- **Q-2 · Descripción que no es una cadena** (número, `null`, objeto, lista). Propuesta: `DESCRIPCION_INVALIDA`, igual que si faltara. Motivo: sigue siendo una descripción inválida y evita un segundo código para el mismo campo.
- **Q-3 · Qué cuenta como «carácter».** Propuesta: caracteres Unicode (puntos de código), no unidades UTF-16, para que un emoji cuente como uno. Motivo: es lo que entiende una persona al escribir; para texto con tildes y eñes no hay diferencia.
- **Q-4 · Orden con el 404 y con la forma del tipo.** Propuesta: la del apartado Decisions (tipo, luego R1, luego vehículo). Motivo: coherente con Q-5 de US-41; la épica no fija el orden.
- **Q-5 · Texto del `message`.** Propuesta: «La descripción es obligatoria y debe tener entre 5 y 200 caracteres». Motivo: la épica fija el código, no el texto; el mensaje es libre.
