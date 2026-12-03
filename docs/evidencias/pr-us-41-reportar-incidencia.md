# [US-41] Reportar una incidencia sobre un vehículo (API)

Closes #52

Historia US-41 (issue #52), épica E4, change `openspec/changes/us-41-reportar-incidencia/`. Contrato en `docs/trabajo/contrato-us-41-reportar-incidencia.md`. Implementación en `docs/trabajo/impl-us-41-reportar-incidencia.md`.

Alcance: endpoint `POST /api/vehiculos/:id/incidencias` con `{ tipo, descripcion }`. La gravedad se deriva del tipo (FRENOS y PINCHAZO GRAVE; BATERIA, LUCES, CADENA y OTRO LEVE). Reportar una incidencia, sea grave o leve, no modifica el estado del vehículo.

Fuera de alcance (cada una es su propia historia): validación de la descripción (US-42), BATERIA solo en patinetes (US-43), duplicadas (US-44), límite de 5 por día (US-45), efecto en el estado del vehículo y anulación de reservas (US-46 a US-48), cola del operario (US-49 en adelante) y pantalla web (US-57).

Estado: APROBADO en G2 (spec, commit af1acc4, `docs/trabajo/g2-us-41-reportar-incidencia.ok`), APROBADO en la revisión independiente (`docs/trabajo/revision-us-41-reportar-incidencia.md`) y aceptado en G3 por una persona.

## Commits (en este orden)

- `af1acc4` US-41: spec aprobada en G2 (change de OpenSpec)
- `68a9fa6` US-41: tests en rojo (tests de esta PR)
- `78cf1d6` US-41: reportar una incidencia sobre un vehículo (implementación y contrato)

El commit `7c4d4cb` (historias de E4, issues #52 a #70) es anterior y compartido con el PR 73; no forma parte de esta historia.

## Criterio -> test -> commit

Ficheros de tests: `apps/api/src/routes/incidencias.test.ts` (rutas) y `apps/api/src/domain/incidencias.test.ts` (dominio).

| Criterio | Test | En rojo (`68a9fa6`) | En verde (`78cf1d6`) |
|---|---|---|---|
| CA1 Tipos graves: PINCHAZO en B-003 y FRENOS en B-005 devuelven 201 con `GRAVE` | rutas, `it.each` «[US-41] CA1» (2 casos) | falla: 404 en lugar de 201 | ok |
| CA2 Tipos leves: BATERIA/P-018, LUCES/B-004, CADENA/B-005, OTRO/B-006 devuelven 201 con `LEVE` | rutas, `it.each` «[US-41] CA2» (4 casos) | falla: 404 en lugar de 201 | ok |
| CA3 Campos de la incidencia creada: LUCES en B-004 por u1 | rutas, «[US-41] CA3» (id IN-002, vehiculoId, usuarioId, tipo, gravedad, descripcion, estado ABIERTA, creadaEn 2026-12-01T08:10:00.000Z, resueltaEn null y fila persistida) | falla: 404 en lugar de 201 | ok |
| CA3 (dominio) id IN-002 siguiente a la semilla, ABIERTA, creadaEn ISO UTC, resueltaEn null | dominio, «crea la incidencia IN-002 ...» | no se ejecuta (módulo inexistente) | ok |
| CA4 Vehículo inexistente: B-999 devuelve 404 `NO_ENCONTRADO` con `message` y sin incidencia creada | rutas, «[US-41] CA4» | **pasa ya**: la ruta no existe y el 404 genérico coincide. Su significado real se obtiene al existir la ruta | ok |
| CA4 (dominio) vehículo inexistente lanza `NO_ENCONTRADO` | dominio, «vehículo inexistente lanza NO_ENCONTRADO» | no se ejecuta (módulo inexistente) | ok |
| Escenarios de gravedad (tabla tipo -> gravedad y `TIPOS_INCIDENCIA`) | dominio, «gravedad derivada del tipo» (6 casos más 1 de `TIPOS_INCIDENCIA`) | no se ejecuta (módulo inexistente) | ok |
| Q-3 Sin cabecera `X-Usuario-Id`: 422 `VALIDACION`, sin incidencia | rutas, «Sin cabecera X-Usuario-Id» (tarea 2.2) | falla: 404 en lugar de 422 | ok |
| Q-4 Tipo desconocido: 422 `VALIDACION`, sin incidencia | rutas, «Tipo desconocido» (tarea 2.2) | falla: 404 en lugar de 422 | ok |
| Q-1 id `IN-NNN` siguiente al máximo | ejercitado por CA3 y por el test de dominio IN-002 | — | ok |
| Q-2 `creadaEn` en ISO UTC | ejercitado por CA3 y por el test de dominio IN-002 | — | ok |
| Q-5 Se valida la forma antes de buscar el vehículo (422 antes que 404) | **sin test específico** (ver hallazgo 2) | — | código: `apps/api/src/routes/incidencias.ts:16-18` |
| Q-6 Sin comprobación de rol ni de estado del vehículo | **sin test específico** (ver hallazgo 2) | — | código, sin cambios de estado |

Resultado en rojo: 9 tests de rutas fallan por aserción y CA4 pasa ya; los 9 de dominio no se ejecutan porque falta el módulo. Los tests no se editaron tras `68a9fa6` (`git diff 68a9fa6 HEAD --name-only` no lista ningún `*.test.ts`).

Nota sobre la trazabilidad automática: `node packages/tools/trazabilidad.mjs` registra US-41 CA1, CA3 y CA4 contra `apps/api/src/routes/incidencias.test.ts`. No detecta CA2, porque el test está en un `it.each` con el identificador dentro de la plantilla del título. La correspondencia de esta tabla es la que vale.

## Verificación

- `npm run build` (raíz): api `tsc --noEmit` sin errores; web `tsc --noEmit && vite build` terminado.
- `npm test` (raíz): api, 21 ficheros y 160 tests en verde (incidencias de rutas 10, incidencias de dominio 9). Web sin tests (`--passWithNoTests`).

## Hallazgos del revisor (baja gravedad, sin correcciones)

Revisión independiente en `docs/trabajo/revision-us-41-reportar-incidencia.md`: APROBADO, sin hallazgos altos ni medios. Tres hallazgos de baja gravedad, aceptados tal cual:

1. **Dependencia del patrón de id.** El id se calcula con `MAX(CAST(SUBSTR(id,4)))` dentro de `db.transaction` (`apps/api/src/domain/incidencias.ts:36-37`), como pedía el criterio. Es correcto, pero depende de que todos los ids sigan el patrón `IN-NNN`. No es un defecto.
2. **Q-5 y Q-6 sin test específico.** El orden 422 antes que 404 (Q-5) y la ausencia de comprobación de rol o de estado del vehículo, incluido un vehículo AVERIADO o un rol OPERARIO (Q-6), no tienen test. La spec no los exige como escenario. El código sí los cumple: `apps/api/src/routes/incidencias.ts:16-18` hace el parse con zod antes de llamar al dominio y no hay comprobación de rol ni de estado.
3. **Mensajes de zod en el 422.** El 422 por forma devuelve en `message` los mensajes de zod, vía `apps/api/src/http/errores.ts:13`. Es el comportamiento común de la base y no filtra datos internos. El 404 solo incluye el id que envió el cliente.

Además, CA4 (B-999 inexistente) pasa ya en el commit en rojo `68a9fa6`, como se indica en la tabla. Su fase roja no es real hasta que exista la ruta.

## Datos sin medir

- Coste de US-41 por separado: sin medir. El libro de la máquina no separa por historia; la salida de hoy suma 0.00 $ (ver `docs/evidencias/coste.md`).
- Número de vueltas y persona responsable: sin medir. Hay una revisión APROBADA y ningún fichero registra correcciones de implementación.
- Modelo del escribano (Haiku 5.5) y del revisor: sin medir (el informe del revisor no declara modelo).
- Discrepancia menor: `docs/trabajo/tests-us-41-reportar-incidencia.md` dice «8 tests de dominio»; el fichero tiene 9 y la revisión también dice 9. Se usa 9.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
