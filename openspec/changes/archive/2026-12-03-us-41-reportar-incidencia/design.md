# Design

## Context

La base común (ver `.claude/memory/decisiones.md`) ya fija: API bajo `/api`, usuario de demo en la cabecera `X-Usuario-Id` (el middleware `usuarioMiddleware` rellena `req.usuario`), `createApp({ db, now })` con reloj inyectable, 422 para datos inválidos, 409 para errores de negocio y 404 para recurso inexistente (`NO_ENCONTRADO`), y zod solo para la forma del cuerpo. La tabla `incidencias` ya existe en `apps/api/src/db/schema.ts` (`id, vehiculo_id, usuario_id, tipo, gravedad, descripcion, estado, creada_en, resuelta_en`) y la semilla trae `IN-001` (B-060, u2, `ABIERTA`). Motivación y alcance: ver proposal.md.

## Goals / Non-Goals

**Goals:**
- Dejar fijada la interfaz del endpoint de reporte y del módulo de dominio para que US-42 a US-48, US-49 y US-57 se apoyen en ella sin rehacerla.

**Non-Goals:**
- Validar descripción, tipo/vehículo, duplicados o límite diario (US-42 a US-45).
- Tocar el estado del vehículo o las reservas (US-46 a US-48).
- Comprobar el rol del usuario (ver pregunta abierta Q-6).

## Decisions

- **Endpoint:** `POST /api/vehiculos/:id/incidencias`, cuerpo `{ tipo, descripcion }`, respuesta 201.
- **Respuesta 201** (campos del diccionario `Incidencia` de E4, en camelCase): `{ id, vehiculoId, usuarioId, tipo, gravedad, descripcion, estado: "ABIERTA", creadaEn, resueltaEn: null }`.
- **Dominio** en `apps/api/src/domain/incidencias.ts`:
  - `TIPOS_INCIDENCIA = ['FRENOS','PINCHAZO','BATERIA','LUCES','CADENA','OTRO']` y `gravedadDeTipo(tipo): 'GRAVE' | 'LEVE'` (función pura: `FRENOS` y `PINCHAZO` son `GRAVE`, el resto `LEVE`).
  - `reportarIncidencia(db, now: Date, vehiculoId, usuarioId, { tipo, descripcion })`: comprueba que el vehículo existe (si no, `DomainError('NO_ENCONTRADO', ...)`, como `reservarVehiculo`), calcula el id, inserta la fila y devuelve la incidencia.
  - El reloj entra como parámetro (`now: Date`); el router le pasa `now()`. Nunca se llama a `Date.now()` en el dominio.
- **Router** `apps/api/src/routes/incidencias.ts` con el mismo patrón que `routes/prestamos.ts` (try/catch con `next(e)`), montado con UNA línea en `routes/index.ts`. Esa línea es el punto de conflicto con otras historias: se resuelve conservando todas las líneas.
- **Forma del cuerpo con zod:** `tipo` debe ser uno de los seis valores y `descripcion` debe ser una cadena; si no, 422 `VALIDACION` (la regla de la forma). La longitud de la descripción NO se valida aquí: la añade US-42 con su propio código (`DESCRIPCION_INVALIDA`), que sustituirá a la comprobación de forma de `descripcion`.
- **Usuario:** el autor sale de `req.usuario.id`. Sin cabecera, 422 `VALIDACION` con el mismo mensaje que `reservar` y `desbloquear` (`Falta la cabecera X-Usuario-Id`).
- **Estado inicial:** `estado = 'ABIERTA'`, `resuelta_en = NULL`, `creada_en = now.toISOString()`.
- **Alternativa descartada:** poner la gravedad como columna elegida por el cliente. Se descarta porque la épica la define como derivada del tipo.

## Risks / Trade-offs

- [US-42 cambia la validación de `descripcion` y puede romper tests de esta historia] → los tests de US-41 usan siempre descripciones válidas de 5 a 200 caracteres.
- [La línea de montaje en `routes/index.ts` choca con otras historias abiertas] → fusionar en orden y conservar ambas líneas; es un conflicto conocido del equipo.
- [US-46 hará que una incidencia `GRAVE` ponga el vehículo `AVERIADO`] → los tests de US-41 no comprueban el estado del vehículo, ni para bien ni para mal, para no bloquear a US-46.

## Open Questions

Lo que E4 no fija. Cada pregunta lleva el valor por defecto que propone esta spec y el motivo; hay que confirmarlas en la puerta G2.

- **Q-1 · Formato del `id`.** Propuesta: `IN-NNN` con tres dígitos y el siguiente al máximo existente (`IN-002` tras la semilla). Motivo: la semilla ya usa `IN-001` y los bonos usan `BN-001` con la misma técnica.
- **Q-2 · Formato de `creadaEn`.** Propuesta: cadena ISO 8601 en UTC (`2026-12-01T08:10:00.000Z` para las 09:10 de Madrid). Motivo: es lo que ya devuelven y guardan reservas y préstamos.
- **Q-3 · Sin cabecera `X-Usuario-Id`.** Propuesta: 422 `VALIDACION`, igual que reservar y desbloquear.
- **Q-4 · `tipo` desconocido o cuerpo sin `tipo`.** Propuesta: 422 `VALIDACION`. La épica solo define 422 para `DESCRIPCION_INVALIDA` y `TIPO_NO_APLICABLE`; ningún criterio de US-41 cubre este caso.
- **Q-5 · Orden entre 404 y la forma del cuerpo.** Propuesta: primero se valida la forma (422) y después se busca el vehículo (404). Es el orden de `routes/bonos.ts`. Con un vehículo inexistente y un cuerpo válido el resultado es 404 (CA4).
- **Q-6 · Quién puede reportar y en qué estado del vehículo.** Propuesta: cualquier usuario de demo identificado (también OPERARIO y GESTOR, ver D-12 de las historias) y cualquier estado del vehículo (incluido `AVERIADO`). La épica no restringe ni lo uno ni lo otro en esta regla.
