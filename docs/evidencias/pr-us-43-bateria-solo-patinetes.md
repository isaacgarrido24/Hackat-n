# [US-43] BATERIA solo sobre patinetes (API)

Closes #54

Historia US-43 (issue #54), épica E4, change `openspec/changes/us-43-bateria-solo-patinetes/`. Contrato en `docs/trabajo/contrato-us-43-bateria-solo-patinetes.md`. Implementación en `docs/trabajo/impl-us-43-bateria-solo-patinetes.md`.

Alcance: regla R2 sobre `POST /api/vehiculos/:id/incidencias` (la misma ruta de US-41 y US-42). Un reporte de tipo `BATERIA` sobre un vehículo que no es `PATINETE` (una bici) responde 422 `TIPO_NO_APLICABLE` con el mensaje «El tipo BATERIA solo se puede reportar sobre un patinete» y no crea ninguna incidencia. `BATERIA` sobre un patinete responde 201. Los demás tipos (`FRENOS`, `PINCHAZO`, `LUCES`, `CADENA`, `OTRO`) siguen aceptándose sobre cualquier vehículo.

Orden de validación: forma del `tipo` (422 `VALIDACION`), luego R1 (422 `DESCRIPCION_INVALIDA`), luego existencia del vehículo (404 `NO_ENCONTRADO`), luego R2 (422 `TIPO_NO_APLICABLE`). R2 va después del 404 porque necesita leer el tipo del vehículo.

Fuera de alcance (cada una es su propia historia): duplicadas (US-44, R3), límite de 5 por día (US-45, R4), efecto en el estado del vehículo (US-46 a US-48) y pantalla web (US-57). Los requisitos de US-41 y US-42 no cambian.

Estado: APROBADO en G2 (spec, commit `b5fcb03`, `docs/trabajo/g2-us-43-bateria-solo-patinetes.ok`, «APROBADO · 2026-12-03»), APROBADO en la revisión independiente (`docs/trabajo/revision-us-43-bateria-solo-patinetes.md`) y aceptado en G3 por una persona.

## Commits (en este orden)

- `b5fcb03` US-43: spec aprobada en G2 (change de OpenSpec)
- `71cd97b` US-43: tests en rojo (tests de esta PR)
- `0839ba3` US-43: BATERIA solo sobre patinetes (implementación y contrato)
- `cd74dcd` US-43: informe de revisión independiente

## Criterio -> test -> commit

Ficheros de tests: `apps/api/src/routes/incidencias-tipo.test.ts` (rutas, 11 tests) y `apps/api/src/domain/incidencias-tipo.test.ts` (dominio, 12 tests). Total: 23 tests nuevos.

| Criterio | Test | En rojo (`71cd97b`) | En verde (`0839ba3`) |
|---|---|---|---|
| CA1 BATERIA sobre B-005 (bici) -> 422 `TIPO_NO_APLICABLE`, sin incidencia | rutas, «[US-43] CA1»; dominio, «BATERIA sobre bici lanza TIPO_NO_APLICABLE, sin fila» | falla: recibe 201 (ruta) y no lanza (dominio) | ok |
| CA1 (Q-3) texto del `message` | dominio, «mensaje "El tipo BATERIA solo se puede reportar sobre un patinete"» | falla: no lanza | ok |
| CA2 BATERIA sobre P-018 (patinete) -> 201 | rutas, «[US-43] CA2»; dominio, «BATERIA sobre P-018 crea incidencia» | pasa ya | ok |
| CA3 CADENA sobre B-005 -> 201 | rutas, «[US-43] CA3»; FRENOS, PINCHAZO, LUCES, OTRO sobre B-005 (rutas); FRENOS, PINCHAZO, LUCES, CADENA, OTRO sobre bici (dominio) | pasa ya | ok |
| Q-1 orden: B-999 con BATERIA -> 404; BATERIA sobre bici con descripción corta -> 422 `DESCRIPCION_INVALIDA`; tipo ALARMA -> 422 `VALIDACION` | rutas y dominio | pasa ya | ok |
| Q-2 semilla: B-005 BICI, P-018 PATINETE | rutas, «[US-43] semilla» y dominio, «semilla» | pasa ya | ok |
| Q-4 estado: bici RESERVADO + BATERIA -> `TIPO_NO_APLICABLE` | dominio | falla: no lanza | ok |

Resultado en rojo (`71cd97b`): `npm test` con 241 tests, 237 pasan y 4 fallan (los 4 nuevos de rechazo R2, por aserción y no por sintaxis); las otras 26 suites siguen en verde. Son 23 tests nuevos: 4 en rojo y 19 que ya pasaban (protegen el orden de Q-1 y que no haya regresiones).

Verde (`0839ba3`): 241/241 en 28 ficheros según la revisión y el implementador. Los tests no se editaron tras `71cd97b`: la revisión confirma con `git diff 71cd97b HEAD --name-only` que no hay ningún `*.test.ts` modificado.

Trazabilidad automática: `node packages/tools/trazabilidad.mjs` registra US-43 CA1 a CA3 contra `apps/api/src/routes/incidencias-tipo.test.ts`. La tabla anterior es la que vale para Q-1 a Q-4, que no son criterios numerados.

## Decisiones Q-1 a Q-4 (confirmadas en G2)

Propuestas en `openspec/changes/us-43-bateria-solo-patinetes/design.md` («Open Questions») y confirmadas en la puerta G2 (`docs/trabajo/g2-us-43-bateria-solo-patinetes.ok`, APROBADO · 2026-12-03). El fichero de G2 registra solo la aprobación; el detalle de las cuatro decisiones consta en el encargo de la puerta.

- **Q-1 · Orden de R2 frente a R1 y al 404 (D-5).** Tipo (zod), luego R1, luego vehículo (404), luego R2. Con una bici inexistente y `BATERIA` el resultado es 404; con una descripción inválida y `BATERIA` sobre bici, 422 `DESCRIPCION_INVALIDA`.
- **Q-2 · Semilla.** Los tests usan B-005 (bici) y P-018 (patinete, batería 19 %), tal como fija la historia.
- **Q-3 · Texto del `message`.** «El tipo BATERIA solo se puede reportar sobre un patinete».
- **Q-4 · Estado del vehículo.** R2 se aplica sea cual sea el estado (`DISPONIBLE`, `RESERVADO`, etc.); el efecto del reporte sobre el estado llega en US-46.

## Verificación

- `npm test` (raíz): en `71cd97b` (rojo) 4 de 241 fallan. En `0839ba3`, 28 ficheros y 241 tests en verde, según la revisión independiente (`docs/trabajo/revision-us-43-bateria-solo-patinetes.md`).
- `npm run build` (raíz): la revisión independiente confirma que `api` (`tsc --noEmit`) y `web` (`tsc` y `vite build`) terminan sin errores. El implementador declara OK en `docs/trabajo/impl-us-43-bateria-solo-patinetes.md`.
- Web: sin tests (`--passWithNoTests`), sale con código 0.

## Hallazgos del revisor (todos de gravedad baja)

Revisión independiente en `docs/trabajo/revision-us-43-bateria-solo-patinetes.md`: APROBADO, sin hallazgos altos ni medios. Cinco hallazgos, todos de gravedad baja, sin corrección de código:

1. **Orden de validación conforme a la spec.** El revisor no encuentra `SPEC-DESVIADA`: cabecera y tipo, luego R1, luego 404, luego R2.
2. **Alcance limitado a R2.** El diff de código son 8 líneas en `apps/api/src/domain/incidencias.ts`; `routes/incidencias.ts` no cambia. No hay R3, R4 ni estado del vehículo.
3. **Sin tests nuevos en la fase verde.** No cambia ningún `*.test.ts` tras `71cd97b`.
4. **Seguridad.** La consulta del vehículo y el INSERT van parametrizados; sin secretos, dependencias nuevas ni llamadas a IA. `TIPO_NO_APLICABLE` ya estaba mapeado a 422 en `errors.ts`.
5. **Tipo desconocido rechazado.** R2 compara con `PATINETE`, así que cualquier tipo distinto de patinete se rechaza, según el diseño.

## Datos sin medir

- Coste de US-43 por separado: sin medir. El libro de la máquina no separa por historia; la salida de hoy suma 0.00 $ en 3 sesiones, idéntica a la de US-42 (ver `docs/evidencias/coste.md`).
- Número de vueltas y persona responsable: sin medir. Hay una revisión APROBADA, el implementador declara «Sin desviaciones de la spec» y ningún fichero registra correcciones de implementación.
- Modelo del escribano (Haiku 5.5) y del revisor: sin medir (el informe del revisor no declara modelo).

🤖 Generated with [Claude Code](https://claude.com/claude-code)
