# [US-42] Validar la descripción de la incidencia (API)

Closes #53

Historia US-42 (issue #53), épica E4, change `openspec/changes/us-42-validar-descripcion/`. Contrato en `docs/trabajo/contrato-us-42-validar-descripcion.md`. Implementación en `docs/trabajo/impl-us-42-validar-descripcion.md`.

Alcance: regla R1 sobre `POST /api/vehiculos/:id/incidencias` (la misma ruta de US-41). La `descripcion` se recorta (trim) y debe tener entre 5 y 200 caracteres Unicode (puntos de código). Si falta, no es cadena, es de solo espacios o queda fuera de ese rango, responde 422 `DESCRIPCION_INVALIDA` y no crea ninguna incidencia. Con 5 o 200 caracteres exactos responde 201 y guarda el texto recortado.

Fuera de alcance (cada una es su propia historia): BATERIA solo en patinetes (US-43, R2), duplicadas (US-44, R3), límite de 5 por día (US-45, R4), efecto en el estado del vehículo (US-46 a US-48), cola del operario (US-49 en adelante) y pantalla web (US-57). Los requisitos de US-41 no cambian.

Estado: APROBADO en G2 (spec, commit `d75c503`, `docs/trabajo/g2-us-42-validar-descripcion.ok`, «APROBADO · 2026-12-03»), APROBADO en la revisión independiente (`docs/trabajo/revision-us-42-validar-descripcion.md`) y aceptado en G3 por una persona.

## Commits (en este orden)

- `d75c503` US-42: spec aprobada en G2 (change de OpenSpec)
- `1cdf1a9` US-42: tests en rojo (tests de esta PR)
- `80e5e20` US-42: validar la descripción de la incidencia (implementación y contrato)
- `c91c403` US-42: informe de revisión independiente

## Criterio -> test -> commit

Ficheros de tests: `apps/api/src/routes/incidencias-descripcion.test.ts` (rutas, 11 tests) y `apps/api/src/domain/incidencias-descripcion.test.ts` (dominio, 27 tests).

| Criterio | Test | En rojo (`1cdf1a9`) | En verde (`80e5e20`) |
|---|---|---|---|
| CA1 «mal» en B-005 (OTRO) -> 422 `DESCRIPCION_INVALIDA`, sin incidencia | rutas, «[US-42] CA1» | falla: no devuelve 422 `DESCRIPCION_INVALIDA` | ok |
| CA2 sin `descripcion` -> 422 `DESCRIPCION_INVALIDA` (no `VALIDACION`) | rutas, «[US-42] CA2» | falla: devuelve `VALIDACION` (zod) | ok |
| CA3 «abcd» -> 422 | rutas, «[US-42] CA3» (1 de 2) | falla: no devuelve 422 | ok |
| CA3 «abcde» -> 201 | rutas, «[US-42] CA3» (2 de 2) | pasa ya (US-41 ya acepta 5 caracteres) | ok |
| CA4 200 caracteres -> 201 | rutas, «[US-42] CA4» | pasa ya (US-41 ya acepta 200 caracteres) | ok |
| CA5 201 caracteres -> 422, sin fila | rutas, «[US-42] CA5» | falla: no devuelve 422 | ok |
| Q-1 Recorte y solo espacios (se rechaza tras recortar; se guarda el texto recortado) | rutas y dominio (`validarDescripcion`, `reportarIncidencia`) | falla | ok |
| Q-2 No cadena (`12345`, `null`, objeto, lista) -> `DESCRIPCION_INVALIDA` | rutas y dominio | falla | ok |
| Q-3 Unicode por puntos de código (emojis de 4, 5, 200 y 201) | dominio | falla (`validarDescripcion is not a function`) | ok |
| Q-4 Orden: tipo, luego R1, luego vehículo. B-999 con descripción inválida -> 422; tipo ALARMA con descripción inválida -> `VALIDACION` | rutas y dominio | B-999: falla (404 en lugar de 422); ALARMA: pasa ya (`VALIDACION`) | ok |
| Q-5 Texto del `message` | dominio | falla | ok |
| Vehículo inexistente con descripción válida -> `NO_ENCONTRADO` (comportamiento de US-41 que se conserva) | dominio | pasa ya | ok |

Resultado en rojo (`1cdf1a9`): suite de `apps/api` con 198 tests, 34 fallan (todos los nuevos) y 164 pasan; US-41 intacto. Son 4 los nuevos que ya pasan: CA3 «abcde», CA4 de 200 caracteres y Q-4 con tipo ALARMA en la ruta, y el de vehículo inexistente en dominio.

Verde (`80e5e20`): 198 tests en 23 ficheros, todos en verde según la revisión. Los tests no se editaron tras `1cdf1a9`: `git diff 1cdf1a9 HEAD --name-only` no lista ningún `*.test.ts` (confirmado por la revisión).

Trazabilidad automática: `node packages/tools/trazabilidad.mjs` registra US-42 CA1 a CA5 contra `apps/api/src/routes/incidencias-descripcion.test.ts`. La correspondencia de la tabla es la que vale para Q-1 a Q-5, que no son criterios numerados.

## Decisiones Q-1 a Q-5 (confirmadas en G2)

Propuestas en `openspec/changes/us-42-validar-descripcion/design.md` («Open Questions») y confirmadas en la puerta G2 (`docs/trabajo/g2-us-42-validar-descripcion.ok`, APROBADO · 2026-12-03).

- **Q-1 · Recorte y solo espacios (D-6).** Se recorta con `trim()` antes de contar y se guarda el texto recortado. Una descripción de solo espacios queda con 0 caracteres y se rechaza.
- **Q-2 · No cadena.** Número, `null`, objeto o lista dan `DESCRIPCION_INVALIDA`, igual que una ausencia.
- **Q-3 · Qué cuenta como carácter.** Puntos de código Unicode, no unidades UTF-16: un emoji cuenta como uno.
- **Q-4 · Orden de validación.** Forma del `tipo` (`VALIDACION`), luego R1 (`DESCRIPCION_INVALIDA`), luego existencia del vehículo (404). Con vehículo inexistente y descripción inválida el resultado es 422.
- **Q-5 · Texto del `message`.** «La descripción es obligatoria y debe tener entre 5 y 200 caracteres».

## Verificación

- `npm test` (raíz): en `1cdf1a9` (rojo) 34 de 198 fallan. En `80e5e20`, 23 ficheros y 198 tests en verde, según la ejecución del revisor independiente (`docs/trabajo/revision-us-42-validar-descripcion.md`). Las rutas de US-41 siguen en verde.
- `npm run build` (raíz): el implementador declara OK (`docs/trabajo/impl-us-42-validar-descripcion.md`). El revisor declara que no lo ejecutó, así que no está verificado de forma independiente.
- Web: sin tests (`--passWithNoTests`), sale con código 0.

## Hallazgos del revisor (baja gravedad, sin correcciones)

Revisión independiente en `docs/trabajo/revision-us-42-validar-descripcion.md`: APROBADO, sin hallazgos altos ni medios. Dos hallazgos de baja gravedad, aceptados tal cual:

1. **Recorte y Unicode vienen del contrato, no de la historia.** La historia deja el trim como duda D-6 (`docs/trabajo/historias-E4.md`). La decisión está en el contrato, cubierta por tests y confirmada en G2 (Q-1 y Q-3). El revisor pidió que una persona la confirmara en G3, y se aceptó en G3.
2. **`descripcion: z.unknown().optional()` en zod.** Zod ya no valida ese campo; la validación pasa íntegra a `validarDescripcion`, que valida tipo, longitud y recorte. No es un fallo: la entrada queda controlada, sin SQL nuevo y con consultas parametrizadas.

Comprobaciones sin hallazgo (revisión): alcance limitado a R1 (sin R2, R3, R4 ni estado del vehículo); 422 con el código y el mensaje del contrato; validación antes de la transacción, sin filas escritas al fallar; sin dependencias ni secretos nuevos.

## Datos sin medir

- Coste de US-42 por separado: sin medir. El libro de la máquina no separa por historia; la salida de hoy suma 0.00 $ (ver `docs/evidencias/coste.md`).
- Número de vueltas y persona responsable: sin medir. Hay una revisión APROBADA y ningún fichero registra correcciones de implementación; el implementador declara «Sin desviaciones».
- Modelo del escribano (Haiku 5.5) y del revisor: sin medir (el informe del revisor no declara modelo).

🤖 Generated with [Claude Code](https://claude.com/claude-code)
