Closes #26

> **AVISO: ESTA RAMA PARTE DE US-20 (PR #79, BORRADOR).** Fusionar **#79 primero** y después este PR. La rama `us-21-validar-devolucion` contiene los commits de US-20. El diff propio de US-21 es `git diff us-20-devolver...HEAD`.
>
> El aviso de NO FUSIONAR de US-20 (hallazgo 3, media: nada validaba titular, estación ni docks) queda cubierto por esta historia según la revisión de US-21. Aun así, el orden de fusión es #79 y luego este PR.

# [US-21] Validar la devolución: titular, estación operativa y dock libre

Historia US-21 (issue #26). Change `openspec/changes/us-21-validar-devolucion/`. Contrato en `docs/trabajo/contrato-us-21-validar-devolucion.md`. Implementación en `docs/trabajo/impl-us-21-validar-devolucion.md`. Revisión independiente en `docs/trabajo/revision-us-21-validar-devolucion.md`.

Estado: APROBADO en G3 (aceptado según el encargo). Revisión independiente: APROBADO, sin hallazgos altos ni medios; 3 hallazgos de baja gravedad.

Commits propios de US-21 (en este orden):
- `7fd4c86` US-21: spec aprobada en G2 (change de OpenSpec)
- `f8a1f2a` US-21: tests en rojo. 15 fallos según el encargo; ningún fichero de `docs/trabajo/` registra ese número (no existe `docs/trabajo/tests-us-21-validar-devolucion.md`).
- `1fcc2a3` US-21: validar titular, estación operativa y dock libre al devolver (implementación y contrato)
- `f38c83f` Merge origin/main en us-21-validar-devolucion (conflictos de evidencias)

## Resumen
- `POST /api/prestamos/:id/devolver` mantiene entrada y salida 200 de US-20. Se añaden tres validadores, en este orden, tras 404 `NO_ENCONTRADO` y 409 `PRESTAMO_YA_FINALIZADO`:
  - 409 `NO_ES_TITULAR` (R7): el usuario de `X-Usuario-Id` no es el titular del préstamo.
  - 409 `ESTACION_NO_OPERATIVA` (R8): la estación destino está inactiva o no existe.
  - 409 `ESTACION_LLENA` (R9): la estación destino no tiene docks libres. Cuentan los vehículos DISPONIBLE, RESERVADO o AVERIADO; EN_USO no cuenta.
- Orden de validación completo: 422 `VALIDACION`, 404 `NO_ENCONTRADO`, 409 `PRESTAMO_YA_FINALIZADO`, `NO_ES_TITULAR`, `ESTACION_NO_OPERATIVA`, `ESTACION_LLENA`. Si fallan varias, se devuelve la primera.
- Los errores nuevos no cambian ni el préstamo ni el vehículo (los validadores corren antes de cualquier UPDATE).
- Nuevo `apps/api/src/domain/docks.ts`: `docksLibres(db, estacionId)`. `CtxDevolver` se amplía con `estacion` (fila o null) y `docksLibres`, consultados una vez dentro de la transacción.
- SQL parametrizado con `?` en todas las consultas nuevas. Sin dependencias nuevas (no se tocó ningún `package.json`), sin migraciones, sin llamadas a IA ni secretos.
- Fuera de alcance: batería (US-22), exceso (US-23) e importe.

## Desviación autorizada (excepción de proceso)

Autorizada por Bogdan y confirmada en el chat. El test `validadoresDevolver` de `apps/api/src/domain/devolucion.test.ts` (de US-20) exigía una lista vacía y quedó obsoleto con la spec de US-21.
- Cambio: se reescribió el test. Se cambió el título del `it` y se eliminó `expect(...).toHaveLength(0)`. Se mantiene `Array.isArray(...)`.
- Es el único test modificado en la rama. Los tests de US-21 no se tocaron.
- El contenido de la lista queda fijado por el test unitario de US-21 (`apps/api/src/domain/validar-devolucion.test.ts`, orden `[soloTitular, estacionOperativa, estacionConDock]`).
- Commit: `1fcc2a3`. Según `git log --stat`, ese fichero cambia 3 líneas (1 inserción y 2 borrados).

## Criterio -> test

Ficheros de tests de aceptación: `apps/api/src/routes/validar-devolucion.test.ts`, `apps/api/src/domain/validar-devolucion.test.ts`, `apps/api/src/domain/docks.test.ts`.

| Criterio | Escenario | Test | Resultado |
|---|---|---|---|
| CA1 otro titular | 409 `NO_ES_TITULAR`; préstamo y vehículo no cambian | `routes/validar-devolucion.test.ts` CA1 (compara filas antes y después) y `domain/validar-devolucion.test.ts` CA1 | ok según la revisión |
| CA2 estación en obras | ST-09, 409 `ESTACION_NO_OPERATIVA`, sin cambios en BD | `routes/validar-devolucion.test.ts` CA2 y `domain/validar-devolucion.test.ts` CA2 | ok según la revisión |
| CA3 estación inexistente | ST-99, 409 `ESTACION_NO_OPERATIVA` (`estacion` = null) | `routes/validar-devolucion.test.ts` CA3 y `domain/validar-devolucion.test.ts` (estacion=null) | ok según la revisión |
| CA4 estación llena | ST-07 con 12 de 12, 409 `ESTACION_LLENA` | `routes/validar-devolucion.test.ts` CA4 y `domain/docks.test.ts` | ok según la revisión |
| CA5 estación con un dock libre | ST-07 con 11 de 12, 200 y vehículo DISPONIBLE en ST-07; EN_USO no cuenta | `routes/validar-devolucion.test.ts` CA5 y `domain/docks.test.ts` | ok según la revisión |
| CA6 orden R7 antes que R9 | Orden entre `NO_ES_TITULAR` y `ESTACION_LLENA` (según la revisión) | `routes/validar-devolucion.test.ts` CA6 | ok según la revisión |
| CA7 orden R8 antes que R9 | ST-07 llena y con activa=0 por UPDATE en el test (según la revisión) | `routes/validar-devolucion.test.ts` CA7 | ok según la revisión |
| CA8 orden R7 antes que R8 | Orden entre `NO_ES_TITULAR` y `ESTACION_NO_OPERATIVA` (según la revisión) | `routes/validar-devolucion.test.ts` CA8 | ok según la revisión |
| Orden entre reglas | `validadoresDevolver` = [soloTitular, estacionOperativa, estacionConDock] | `domain/validar-devolucion.test.ts` | ok según la revisión |
| Hallazgo 3 de US-20 | Titular, estación inexistente, estación inactiva o llena: cada vía tiene test | CA1 a CA4 anteriores | cerrado según la revisión |

## Revisión independiente (hallazgos)
1. [baja] Falta un test explícito de que un usuario distinto del titular recibe `PRESTAMO_YA_FINALIZADO` y no `NO_ES_TITULAR`. El orden es correcto (`apps/api/src/domain/prestamos.ts`, 404, luego FINALIZADO y después validadores). Laguna de cobertura, no de comportamiento.
2. [baja] Condición de carrera no probable en este entorno: `better-sqlite3` es síncrono y `db.transaction` serializa la lectura de estación, `docksLibres`, validadores y UPDATE.
3. [baja, sin acción] `docksLibres` devuelve 0 si la estación no existe. No altera el resultado, porque R8 salta antes que R9.
- Seguridad: SQL parametrizado; `estacionId` validado como string no vacío en la ruta; sin secretos; sin llamadas a IA ni `fetch` en el diff. Sin hallazgos altos.
- SPEC-DESVIADA: ninguna.

## Pruebas
- `npm run build`: OK según la revisión (vite build y tsc sin errores).
- `npm test`: 29 ficheros de test y 213 tests en verde según la revisión. El paquete web no tiene tests y sale con código 0 (`--passWithNoTests`).
- En rojo en `f8a1f2a`: 15 fallos según el encargo (dato no registrado en ficheros).
- Diff propio: `git diff us-20-devolver...HEAD` (no ejecutado al redactar este cuerpo: sin medir). Los commits propios de US-21 tocan 15 ficheros según `git log --stat` (6 en `7fd4c86`, 3 en `f8a1f2a` y 6 en `1fcc2a3`).

## Pendientes y datos sin medir
- Persona responsable y número de vueltas: sin medir. Hay una revisión APROBADA y ningún fichero registra correcciones de implementación.
- Modelo del escribano y del revisor: sin medir. El informe de revisión no declara el modelo.
- Coste de US-21 por separado: sin medir (ver `docs/evidencias/coste.md`).
- Hallazgo 1 de la revisión (test de `PRESTAMO_YA_FINALIZADO` frente a no titular): abierto, baja gravedad.
- Fusión: #79 (US-20) antes que este PR.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
