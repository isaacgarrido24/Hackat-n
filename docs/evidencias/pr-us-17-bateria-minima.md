# [US-17] Exigir batería mínima del 20 % en patinetes

Closes #22

Historia US-17 (issue #22), regla R5 de E2. Change `openspec/changes/us-17-bateria-minima/`. Contrato en `docs/trabajo/contrato-us-17-bateria-minima.md`. Regla de E2 cubierta: R5 (batería mínima del 20 % para patinetes), aplicada a reservar y a desbloquear. R3, R4 y R6 quedan fuera (US-15, US-16 y US-18); la verificación del orden completo de validación es US-19.

Estado: APROBADO en G3 (aceptado según el encargo). **Hallazgo 3 (baja) PENDIENTE**, a cubrir en US-19. El hallazgo 1 es una excepción de proceso aceptada en G3. El hallazgo 2 (incoherencia documental) queda sin corregir: el hook guardia del escribano bloqueó la edición de `docs/trabajo/tests-us-17-bateria-minima.md`; ver «Pendientes».

Commits (en este orden):
- `359e20c` US-17: spec aprobada en G2 (change de OpenSpec)
- `2a9a732` US-17: tests en rojo
- `d7af500` US-17: exigir batería mínima del 20 % en patinetes (implementación y contrato)
- `571aeeb` US-17: test unitario del validador de batería

## Resumen
- Nuevo módulo `apps/api/src/domain/bateria.ts`: `BATERIA_MINIMA = 20` y el validador genérico `bateriaSuficiente`. Un PATINETE con batería menor del 20 % o nula responde 409 `BATERIA_INSUFICIENTE`. El `message` incluye el porcentaje actual y el mínimo. Las bicis no tienen límite.
- El validador va justo después de R2 en las dos listas: `apps/api/src/domain/reservas.ts:19` (`[dentroDeServicio, vehiculoDisponible, bateriaSuficiente]`) y `apps/api/src/domain/prestamos.ts:23` (`[dentroDeServicio, vehiculoDesbloqueable, bateriaSuficiente]`). Así R3 y R4 podrán insertarse entre R2 y R5.
- Las reglas se evalúan dentro de `db.transaction` antes de cualquier INSERT o UPDATE, así que un 409 no deja cambios.
- Sin cambios en entradas ni en respuestas 2xx. Sin migraciones, sin endpoints nuevos y sin dependencias nuevas. El 409 sale de `statusFor` por defecto.
- Suposiciones del design: un patinete con batería nula se trata como insuficiente; el texto del `message` no es contrato.

## Excepción de proceso (para G3)
El test unitario `apps/api/src/domain/bateria.test.ts` (tareas 1.1 y 1.2) **no lo escribió el implementador**: el hook guardia impide al implementador escribir ficheros `*.test.ts`. Lo escribió el probador tras la implementación (commit `571aeeb`), a partir de la spec y el design. **Aceptada en G3.**

## Orden de la spec y de los tests
Esta vez la spec se commiteó antes de los tests en rojo (`359e20c` antes que `2a9a732`), a diferencia de US-13. El revisor comprobó con `git diff 359e20c HEAD` sobre la spec y el design que no cambiaron tras G2. El revisor también comprobó con una mutación que el orden R2 antes que R5 está protegido por dos tests (ver «Pruebas»).

## Criterio -> test

Fichero de tests de aceptación: `apps/api/src/routes/bateria.test.ts`. Tests unitarios del validador: `apps/api/src/domain/bateria.test.ts`.

| Criterio | Escenario | Test | Resultado |
|---|---|---|---|
| CA1 desbloqueo al 19 % | P-018 al 19 %, desbloquear: 409 `BATERIA_INSUFICIENTE`, P-018 sigue DISPONIBLE, sin reservas ni préstamos nuevos | `[US-17] CA1` (`routes/bateria.test.ts:19`) | en rojo en `2a9a732` (201 en vez de 409); en verde en `d7af500` |
| CA2 desbloqueo al 20 % exacto | P-017 al 20 %, desbloquear: 201, estado `EN_USO` y un préstamo más | `[US-17] CA2` (`routes/bateria.test.ts:32`); unidad 19 y 20 % en `domain/bateria.test.ts:19` y `:22` | pasa ya en rojo (201); verde en `d7af500` |
| CA3 reserva al 19 % | P-018 al 19 %, reservar: 409 sin cambios | `[US-17] CA3` (`routes/bateria.test.ts:41`) | en rojo en `2a9a732` (201 en vez de 409); en verde en `d7af500` |
| CA4 bici con batería nula | B-003 (batería null), desbloquear: 201; confirma en BD que la batería es null | `[US-17] CA4` (`routes/bateria.test.ts:54`); unidad `domain/bateria.test.ts:31` | pasa ya en rojo (201); verde en `d7af500` |
| R2 antes que R5 al desbloquear | P-018 reservado por u1 con 19 %; u2 recibe `VEHICULO_NO_DISPONIBLE` | `[US-17] R2 antes que R5 al desbloquear` (`routes/bateria.test.ts:65`) | pasa ya en rojo; la mutación del revisor lo detecta |
| R2 antes que R5 al reservar (tarea 2.2) | Patinete reservado por otro con batería baja: `VEHICULO_NO_DISPONIBLE` | `[US-17] R2 antes que R5 al reservar` (`routes/bateria.test.ts:78`) | pasa ya en rojo; la mutación del revisor lo detecta |
| Patinete con batería nula = insuficiente (suposición del design) | Batería null en patinete | `domain/bateria.test.ts:28` | verde (unitario, `571aeeb`) |
| Constante 20 y message con porcentaje y mínimo (tareas 1.1 y 1.2) | `BATERIA_MINIMA = 20`; message «Batería N %, mínimo 20 %» | `domain/bateria.test.ts:16` y `:34` | verde (unitario, `571aeeb`) |
| Sin regresión US-11 a US-13 | Tests de horario, desbloquear, préstamos y reservas | `routes/horario.test.ts` (9), `routes/desbloquear.test.ts` (6), `routes/prestamos.test.ts` (5), `domain/reservas.test.ts` (4) | verde |

Los 409 comprueban el `code`, que el estado del vehículo no cambia y que no se crea reserva ni préstamo (por recuento de filas antes y después).

## Hallazgos del revisor

Revisión independiente en `docs/trabajo/revision-us-17-bateria-minima.md`: **APROBADO**, sin hallazgos altos ni medios. Revisión realizada con Opus según el encargo; el informe no declara el modelo.

1. **(baja) Excepción de proceso: ACEPTADA EN G3.** `apps/api/src/domain/bateria.test.ts` se añadió después del commit en rojo (`571aeeb`). El revisor comprobó que `git diff 2a9a732 HEAD -- apps/api/src/routes/bateria.test.ts` sale vacío: el test en rojo no cambió. El fichero solo añade tests y no rebaja ninguna aserción existente; lo escribió el probador, no el implementador; cubre las tareas 1.1 y 1.2; los valores esperados (19, 20, 100, null, BICI) salen de la spec y del design y no del código. El revisor indica que no puede verificar solo con el historial que se escribiera sin mirar la implementación. Por eso G3 deja constancia de la excepción.
2. **(baja) Incoherencia documental: PENDIENTE (bloqueado).** `docs/trabajo/tests-us-17-bateria-minima.md` línea 3 decía que el test unitario lo escribe el implementador; la línea 16 dice que se añadió tras la implementación. La línea 3 debe decir que lo escribió el probador. La corrección está pendiente porque el hook guardia del escribano bloquea la escritura fuera de `docs/evidencias/`. No afecta al código.
3. **(baja) Sin test de R1 antes que R5: PENDIENTE, para US-19.** Ningún test de US-17 cubre la combinación «fuera de horario + batería baja». El orden se cumple por construcción en `apps/api/src/domain/reservas.ts:19` y `apps/api/src/domain/prestamos.ts:23`, pero no hay test que lo fije. El design difiere la verificación del orden completo a US-19, así que queda fuera del alcance de esta historia.
4. **(informativo) Sin acción.** El 409 de batería y el patinete con batería nula se comprueban solo en unidad a nivel de dominio, no por HTTP: la semilla no tiene ningún patinete con batería nula. Es coherente con la spec, que no pide ese escenario por HTTP.

Revisión de código, spec y contrato: sin SPEC-DESVIADA. Código, spec y contrato coinciden. Alcance: solo `bateria.ts`, la línea de la lista en `reservas.ts` y en `prestamos.ts`, los tests y la documentación del change. Seguridad: el diff no toca ningún `package.json` ni lockfile; sin secretos; el SQL nuevo va parametrizado; sin llamadas a IA; sin entradas nuevas.

## Pruebas
- Tests en rojo en `2a9a732`: 6 tests de `routes/bateria.test.ts`; 2 fallan por aserción (CA1 y CA3) y 4 pasan (CA2, CA4 y los dos de orden R2 antes que R5).
- Implementación en `d7af500`: `npm run build` OK. `npm test` en raíz: 13 ficheros y 97 tests en verde, con `routes/bateria.test.ts` 6/6 y US-11 a US-13 sin regresión.
- Con el test unitario de `571aeeb`: `npm test` en raíz, 14 ficheros y 104 tests en verde según la revisión (97 + 7). Web sin tests, código 0.
- Mutación del revisor: en `reservas.ts:19` y `prestamos.ts:23` se cambió el orden de la lista para que el validador de batería (R5) vaya antes que R2. `npx vitest run` en `apps/api`: 2 failed y 102 passed. Fallan exactamente «[US-17] R2 antes que R5 al desbloquear» y «[US-17] R2 antes que R5 al reservar». Después se restauró con `git checkout` de los dos ficheros.

## Pendientes y datos sin medir
- Hallazgo 3 (baja): PENDIENTE. Test de R1 antes que R5, propuesto en US-19.
- Hallazgo 2 (baja): PENDIENTE. Corregir la línea 3 de `docs/trabajo/tests-us-17-bateria-minima.md` (bloqueado por el hook guardia del escribano en esta sesión).
- Coste de US-17 por separado: sin medir (ver `docs/evidencias/coste.md`).
- Número de vueltas de US-17 y persona responsable: sin medir. Hay una sola revisión registrada; ningún fichero registra correcciones de implementación.
- Modelo del escribano (Haiku 5.5): sin medir.
- Modelo del revisor: Opus según el encargo; el informe `docs/trabajo/revision-us-17-bateria-minima.md` no lo declara.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
