# Registro de historias

Change `base-comun` (commit 17f9072, rama `base-comun`). Es el andamiaje común: no tiene historia de usuario ni issue, así que ocupa una sola fila.

| US | Persona | Vueltas | Veredicto | Tests | Coste |
|---|---|---|---|---|---|
| base-comun (sin US) | sin medir | sin medir | APROBADO en G3 (`docs/trabajo/revision-base-comun.md`); G2 aprobado el 2026-12-02 (`docs/trabajo/g2-base-comun.ok`) | 27 tests de API pasados según la revisión (dominio 14, db 7, http 6). La web no tiene tests (`No test files found`, código 0). No existe `docs/trabajo/tests-base-comun.md`. | sin medir por change. El libro de la máquina suma 1.14 $ de 50 $ en 2 sesiones (ver `coste.md`); no se puede atribuir a este change. |
| US-37 (issue #39, rama `us-37-contratar-bono`) | sin medir | 1 corrección: revisión 1 RECHAZADO (en a0cb3b5), corrección en a0cb3b5, revisión 2 APROBADO | APROBADO en revisión 2 (`docs/trabajo/revision-us-37-contratar-bono.md`); G3 aceptado por una persona | `apps/api/src/routes/bonos.test.ts`: 15 tests pasados (12 de ac1b193 y 3 del `it.each` de f8d7072). API 42/42, build OK. La web no tiene tests. | sin medir por change. El libro de la máquina suma 2.87 $ de 50 $ a 2026-12-03 en 10 sesiones, sin separar por change (ver `coste.md`). |
| US-1 · Listar estaciones activas ordenadas por nombre (issue #6, rama `us-1-listar-estaciones`) | sin medir | sin medir | APROBADO en G3 (aceptado por una persona); revisión `docs/trabajo/revision-us-1-listar-estaciones.md` (commit `61f2a21`), sin hallazgos altos ni medios; hallazgos bajos 2 pendientes en `.claude/memory/decisiones.md` | 3 tests (CA1, CA2, CA3) en `apps/api/src/routes/estaciones.test.ts`; en rojo en `4d09644` (3 failed, 404) y en verde en `8cdc938` (api 30/30 pasan). Detalle en `docs/trabajo/tests-us-1-listar-estaciones.md` y `docs/evidencias/pr-us-1-listar-estaciones.md`. | sin medir por historia (el libro de la máquina no separa por US; total de la máquina 3.00 $ de 50 $, ver `coste.md`) |
| US-11 · Reservar un vehículo durante 10 minutos (issue #16, rama `us-11-reservar`) | sin medir | sin medir (ningún fichero registra el número de vueltas) | APROBADO en G3 (aceptado por una persona, según el encargo); revisión `docs/trabajo/revision-us-11-reservar.md`, sin hallazgos altos ni medios; 4 hallazgos bajos incluidos en `docs/evidencias/pr-us-11-reservar.md` | 5 tests de US-11 en `apps/api/src/routes/prestamos.test.ts` (CA1 x2, CA2, CA3 y «sin cabecera», 422); en rojo en `60835ef` (5 failed) y en verde en `8cdc938`. Más 4 tests unitarios de validadores en `apps/api/src/domain/reservas.test.ts`. API: 39 tests en verde (6 ficheros) según la revisión. Detalle en `docs/trabajo/tests-us-11-reservar.md`. | sin medir por historia (el libro no separa por US; total de la máquina 3.12 $ de 50 $ en la salida del 2026-12-03, ver `coste.md`) |
| US-31 · Calcular el importe de una bici al devolverla (issue #33, rama `us-31-32-importe-viaje`) | sin medir | 1 revisión, 0 correcciones registradas en ficheros | APROBADO por la revisión independiente, sin hallazgos altos ni medios (2 bajos); G2 APROBADO el 2026-12-03 (`docs/trabajo/g2-us-31-32-importe-viaje.ok`); G3 aceptado por una persona el 2026-12-03 | 5 tests de US-31 en `apps/api/src/domain/tarifas.test.ts`; en rojo en `2e4bc8b` (0 tests ejecutados, módulo inexistente) y en verde en `dccab4a` (8/8 en el fichero). `npm test` 62/62 según la revisión. Detalle en `docs/trabajo/tests-us-31-32-importe-viaje.md`. | sin medir por historia (el libro no separa por US; total de la máquina 3.80 $ de 50 $, ver `coste.md`) |
| US-32 · Calcular el importe de un patinete al devolverlo (issue #34, rama `us-31-32-importe-viaje`) | sin medir | 1 revisión, 0 correcciones registradas en ficheros | APROBADO por la revisión independiente (mismo change que US-31); G2 APROBADO el 2026-12-03; G3 aceptado por una persona el 2026-12-03 | 3 tests de US-32 en `apps/api/src/domain/tarifas.test.ts` (mismo fichero y mismos commits que US-31). Detalle en `docs/trabajo/tests-us-31-32-importe-viaje.md`. | sin medir por historia (ver fila de US-31 y `coste.md`) |

Notas:
- "Persona" y "Vueltas" no están en ningún fichero del change: sin medir.
- Los criterios de `openspec/changes/base-comun/specs/` no llevan identificador `CAn`, así que `trazabilidad-auto.md` no los cuenta (salida del script: `0/0 criterios con test`). La correspondencia criterio -> test está en `docs/evidencias/pr-base-comun.md`.
- US-37: "Persona" sin medir (ningún fichero registra quién ejecutó cada rol). `docs/trabajo/tests-us-37-contratar-bono.md` está desactualizado: describe 12 tests en rojo (404) del commit ac1b193 y no recoge los 3 casos añadidos en f8d7072.
- US-37 en `trazabilidad-auto.md`: el script cuenta 121 criterios (de `historias-E1.md` y `historias-E2.md`) y 0 con test. Los criterios de US-37 no aparecen porque `docs/trabajo/historias-E3.md` no existe. La correspondencia criterio -> test está en `docs/evidencias/pr-us-37-contratar-bono.md`.

## Actualización US-12 (issue #17, rama `us-12-desbloquear`)

Fila añadida al final del fichero para no tocar la tabla anterior (evita conflictos con otras ramas).

| US | Persona | Vueltas | Veredicto | Tests | Coste |
|---|---|---|---|---|---|
| US-12 · Desbloquear un vehículo e iniciar el préstamo (issue #17, rama `us-12-desbloquear`) | sin medir | sin medir (el informe de revisión describe una sola revisión; ningún fichero registra vueltas de corrección) | APROBADO en G3 (aceptado por una persona, según el encargo); revisión `docs/trabajo/revision-us-12-desbloquear.md`, sin hallazgos altos ni medios; 4 hallazgos bajos en `docs/evidencias/pr-us-12-desbloquear.md`. Revisor ejecutado con Opus según el encargo (US-11 se ejecutó con Sonnet); el informe de revisión no declara el modelo. | 6 tests de US-12 en `apps/api/src/routes/desbloquear.test.ts` (CA1 a CA5 y «sin cabecera»); en rojo en `be51e90` (6 failed, 404) y en verde en `e433e06`. Más 9 tests de dominio en `apps/api/src/domain/prestamos.test.ts` (fichero nuevo, añadido después de `be51e90`). API: 69 tests en verde (9 ficheros) según la revisión. Detalle en `docs/trabajo/tests-us-12-desbloquear.md`. | sin medir por historia (el libro no separa por US; total de la máquina 5.18 $ de 50 $ en la salida del 2026-12-03, sesión 393f6a0e, ver `coste.md`) |

## Actualización US-33 (issue #35, rama `us-33-aplicar-bono`)

| US | Persona | Vueltas | Veredicto | Tests | Coste |
|---|---|---|---|---|---|
| US-33 · Aplicar el bono vigente al inicio del préstamo (issue #35, rama `us-33-aplicar-bono`) | sin medir | 1 revisión APROBADA, 0 correcciones registradas en ficheros | APROBADO por la revisión independiente, sin hallazgos altos ni medios (2 bajos, `docs/trabajo/revision-us-33-aplicar-bono.md`); G2 APROBADO el 2026-12-03 (`docs/trabajo/g2-us-33-aplicar-bono.ok`); G3: sin registro en ficheros | 8 tests de US-33 (CA1 a CA8) en `apps/api/src/domain/tarifas.test.ts`; en rojo en `4138aab` (número de fallos sin medir) y en verde en `a8dbabd`. `npm test` en apps/api 85/85 según la revisión. No existe `docs/trabajo/tests-us-33-aplicar-bono.md`. CA8 es derivado y no está en `historias-E3.md`. | sin medir por historia (el libro no separa por US; total de la máquina 4.85 $ de 50 $ en la salida del 2026-12-03, ver `coste.md`) |

## Actualización US-13 (issue #18, rama `us-13-horario`)

Fila añadida al final del fichero, sin tocar las anteriores.

| US | Persona | Vueltas | Veredicto | Tests | Coste |
|---|---|---|---|---|---|
| US-13 · Restringir reserva y desbloqueo al horario de servicio (issue #18, rama `us-13-horario`) | sin medir | sin medir (el informe de revisión describe una sola revisión; ningún fichero registra correcciones de implementación) | APROBADO en G3 (aceptado por una persona, según el encargo); revisión `docs/trabajo/revision-us-13-horario.md` (revisión independiente realizada con Opus según el encargo; el informe no declara el modelo): APROBADO, sin hallazgos altos. **Hallazgo 1 (media) PENDIENTE**: no hay test que cubra R1 antes que R2 en reservar (se aceptó en G3 sin corregir; propuesta: cubrirlo en US-19, orden de validación). **Hallazgo 2 (baja) abierto**: no hay test de regresión de cambio horario. Hallazgos 3 a 5 en `docs/evidencias/pr-us-13-horario.md`. | 9 tests de US-13 en `apps/api/src/routes/horario.test.ts` (CA1 a CA6, dos de la spec de verano y «R1 antes que R2»); en rojo en `cdb45cf` (5 fallan por aserción, 4 pasan) y en verde en `765a8af`. Más tests unitarios de límites y horario en `apps/api/src/domain/horario.test.ts` (número sin medir). API: 91 tests en verde (12 ficheros) según la revisión; `npm run build` OK. La web no tiene tests. Detalle en `docs/trabajo/tests-us-13-horario.md`. | sin medir por historia (el libro no separa por US; total de la máquina 6.68 $ de 50 $ en la salida del 2026-12-03 11:39, sesión 393f6a0e, ver `coste.md`) |

Notas:
- "Persona", "Vueltas" y modelo del escribano (Haiku 5.5) no están en ningún fichero: sin medir.
- `trazabilidad-auto.md`: `node packages/tools/trazabilidad.mjs` imprime `30/162 criterios con test` en esta ejecución (2026-12-03). La salida no desglosa por historia, así que los criterios de US-13 que cuenta el script son sin medir.

## Actualización US-17 (issue #22, rama `us-17-bateria-minima`)

Fila añadida al final del fichero, sin tocar las anteriores.

| US | Persona | Vueltas | Veredicto | Tests | Coste |
|---|---|---|---|---|---|
| US-17 · Exigir batería mínima del 20 % en patinetes (issue #22, rama `us-17-bateria-minima`) | sin medir | sin medir (el informe de revisión describe una sola revisión; ningún fichero registra correcciones de implementación). Excepción de proceso: el test unitario lo escribió el probador tras la implementación (ver PR) | APROBADO en G3 (aceptado según el encargo); revisión `docs/trabajo/revision-us-17-bateria-minima.md` realizada con Opus según el encargo (el informe no declara el modelo): APROBADO, sin hallazgos altos ni medios. Hallazgo 1 (baja): excepción de proceso aceptada en G3. Hallazgo 2 (baja): incoherencia documental, corrección pendiente (ver PR). Hallazgo 3 (baja): sin test de R1 antes que R5, PENDIENTE para US-19. Hallazgo 4 (informativo). Detalle en `docs/evidencias/pr-us-17-bateria-minima.md`. | 6 tests de US-17 en `apps/api/src/routes/bateria.test.ts` (CA1 a CA4 y dos de orden R2 antes que R5); en rojo en `2a9a732` (2 fallan por aserción, 4 pasan) y en verde en `d7af500` (97 tests en 13 ficheros, antes del unitario). Más 7 tests unitarios en `apps/api/src/domain/bateria.test.ts` (añadidos en `571aeeb`). API: 104 tests en verde (14 ficheros) según la revisión; `npm run build` OK. La web no tiene tests. Detalle en `docs/trabajo/tests-us-17-bateria-minima.md`. | sin medir por historia (el libro no separa por US; total de la máquina 9.60 $ de 50 $ en la salida del 2026-12-03 12:30, sesión 393f6a0e, ver `coste.md`) |

Notas:
- "Persona", "Vueltas" y modelo del escribano (Haiku 5.5) no están en ningún fichero: sin medir.
- `trazabilidad-auto.md`: `node packages/tools/trazabilidad.mjs` imprime `34/162 criterios con test` en esta ejecución (2026-12-03). La cifra anterior de US-13 era 30/162. La salida no desglosa por historia, así que los criterios de US-17 que cuenta el script son sin medir.

## Actualización US-16 (issue #21, rama `us-16-un-prestamo-activo`)

Fila añadida al final del fichero, sin tocar las anteriores.

| US | Persona | Vueltas | Veredicto | Tests | Coste |
|---|---|---|---|---|---|
| US-16 · Un préstamo activo por usuario (issue #21, rama `us-16-un-prestamo-activo`) | sin medir | sin medir (una sola revisión registrada; ningún fichero registra correcciones de implementación) | APROBADO en G3 (aceptado según el encargo); revisión `docs/trabajo/revision-us-16-un-prestamo-activo.md` realizada con Opus según el encargo (el informe no declara el modelo): APROBADO, sin hallazgos altos. **Hallazgo 1 (media) PENDIENTE**: falta test de R4 antes que R5 al reservar; la tarea 2.2 está marcada como hecha. **Hallazgo 2 (media)**: campo `actividad` opcional, decisión de diseño; cubrir en US-19. **Hallazgo 3 (baja) PENDIENTE**: CA5 dice 09:15 y usa 09:10; relevante con US-18. Hallazgos 4 y 5 (baja) tal cual. Detalle en `docs/evidencias/pr-us-16-un-prestamo-activo.md`. | 8 tests de integración en `apps/api/src/routes/prestamo-activo.test.ts` (CA1 a CA5 y tres de orden); en rojo en `c393988` (3 fallan por aserción, 5 pasan) y en verde en `c77e25d`. Más 5 tests unitarios del validador en `apps/api/src/domain/actividad.test.ts` (en rojo en `c393988`: módulo inexistente). API: 117 tests en verde (16 ficheros) según la revisión; `npm run build` OK. La web no tiene tests. Detalle en `docs/trabajo/tests-us-16-un-prestamo-activo.md`. | sin medir por historia (el libro no separa por US; total de la máquina 11.36 $ de 50 $ en la salida del 2026-12-03 12:50, sesión 393f6a0e, ver `coste.md`) |

Notas:
- "Persona", "Vueltas" y modelo del escribano (Haiku 5.5) no están en ningún fichero: sin medir.
- `trazabilidad-auto.md`: `node packages/tools/trazabilidad.mjs` imprime `39/162 criterios con test` en esta ejecución (2026-12-03). La cifra anterior de US-17 era 34/162. La salida no desglosa por historia, así que los criterios de US-16 que cuenta el script son sin medir.

## Actualización US-34 y US-35 (issues #36 y #37, rama `us-34-35-tope-recargo`)

Fila añadida al final del fichero, sin tocar las anteriores. Una fila por historia.

| US | Persona | Vueltas | Veredicto | Tests | Coste |
|---|---|---|---|---|---|
| US-34 · Limitar lo cobrado por el tope diario (issue #36, rama `us-34-35-tope-recargo`) | sin medir | 1 revisión registrada, 0 correcciones registradas en ficheros | APROBADO por la revisión independiente, sin hallazgos altos ni medios (`docs/trabajo/revision-us-34-35-tope-recargo.md`); G2 APROBADO el 2026-12-03 (`docs/trabajo/g2-us-34-35-tope-recargo.ok`); G3: sin registro en ficheros. P3 (viaje no cobrado, E4 R7) abierta: afecta al cómputo del tope. | 6 tests de US-34 en `apps/api/src/domain/tarifas-tope.test.ts` (CA1 a CA5 y «cambio de día en Madrid»); en rojo en `1d4fd84` (los 9 tests de US-34 y US-35 fallan, 0 pasan) y en verde en `f0f35d2`. Comparten fichero con US-35. `npm test` raíz 134 tests pasan según la revisión. Detalle en `docs/trabajo/tests-us-34-35-tope-recargo.md`. | sin medir por historia (el libro no separa por US; total de la máquina 6.60 $ de 50 $ en la salida del 2026-12-03, ver `coste.md`) |
| US-35 · Sumar el recargo por exceso de 4 h (issue #37, rama `us-34-35-tope-recargo`) | sin medir | 1 revisión registrada, 0 correcciones registradas en ficheros | APROBADO por la revisión independiente (mismo change que US-34); G2 APROBADO el 2026-12-03; G3: sin registro en ficheros. Limitación conocida: sin test de que `calcularCargo` ignore los minutos para decidir el exceso (decidida por una persona). | 3 tests de US-35 en `apps/api/src/domain/tarifas-tope.test.ts` (CA1 a CA3); mismos commits que US-34. Detalle en `docs/trabajo/tests-us-34-35-tope-recargo.md`. | sin medir por historia (ver fila de US-34 y `coste.md`) |

Notas:
- "Persona" y "Vueltas" no están en ningún fichero del change: sin medir o como se indica en la tabla.
- Modelos por rol según `.claude/agents`: probador sonnet, implementador sonnet, revisor-independiente sonnet, escribano haiku. El orquestador es sonnet según el encargo. El modelo de cada sesión no se puede comprobar en `coste.md`.
- `trazabilidad-auto.md`: `node packages/tools/trazabilidad.mjs` imprime `54/162 criterios con test` en esta ejecución (2026-12-03). El script lee los criterios de US-34 y US-35 de `docs/trabajo/historias-E3.md` y los cuenta con test (8 filas). El cambio de día en Madrid no es un CA de `historias-E3.md`, así que no entra en el conteo.

## Actualización US-15 (issue #20, rama `us-15-usuario-bloqueado`)

Fila añadida al final del fichero, sin tocar las anteriores.

| US | Persona | Vueltas | Veredicto | Tests | Coste |
|---|---|---|---|---|---|
| US-15 · Usuario bloqueado (issue #20, rama `us-15-usuario-bloqueado`) | PC2 aceptó G3; resto de roles sin medir | 0 (0 correcciones) | APROBADO en G3 (aceptado por PC2 el 2026-12-03); revisión `docs/trabajo/revision-us-15-usuario-bloqueado.md` realizada con Opus según el encargo (el informe no declara el modelo): APROBADO, sin hallazgos altos. Tres hallazgos de cobertura de severidad media **PENDIENTES para US-19**: H1 (falta orden R3 antes que R4 al desbloquear), H2 (faltan órdenes R2 antes que R3 y R3 antes que R5 al reservar) y H3 (el test del reloj inyectado solo cubre reservar). Hallazgos bajos informativos (excepción del puerto da 500 con rollback; puerto síncrono). Detalle en `docs/evidencias/pr-us-15-usuario-bloqueado.md`. | 12 tests de US-15: 8 de integración en `apps/api/src/routes/bloqueo.test.ts` (CA1 a CA3, usuario no bloqueado, reloj inyectado y tres de orden) y 4 unitarios en `apps/api/src/domain/bloqueo.test.ts`. En rojo en `b619305` (5 fallos de aserción en la API y 1 fichero sin cargar; 120 previos pasan) y en verde en `8bffa19`. API: 129 tests en verde (18 ficheros) según la revisión; `npm run build` OK. La web no tiene tests. Detalle en `docs/trabajo/tests-us-15-usuario-bloqueado.md`. | sin medir por historia (el libro no separa por US; total de la máquina 13.45 $ de 50 $ en la salida del 2026-12-03 13:04, sesión 393f6a0e, ver `coste.md`) |

Notas:
- "Persona" (salvo PC2 para G3), "Vueltas" y modelo del escribano (Haiku 5.5) no están en ningún fichero del change: sin medir.
- `trazabilidad-auto.md`: `node packages/tools/trazabilidad.mjs` imprime `42/162 criterios con test` en esta ejecución (2026-12-03). La cifra anterior de US-16 era 39/162. Los tres criterios de US-15 (CA1 a CA3) ya cuentan con test en el script; el resto de la cifra no se desglosa por historia.

## Actualización US-14 (issue #19, rama `us-14-no-disponibles`)

Fila añadida al final del fichero, sin tocar las anteriores.

| US | Persona | Vueltas | Veredicto | Tests | Coste |
|---|---|---|---|---|---|
| US-14 · Rechazar vehículos no disponibles (issue #19, rama `us-14-no-disponibles`) | sin medir | sin medir (una sola revisión registrada; ningún fichero registra correcciones de implementación) | APROBADO en G3 (aceptado según el encargo); revisión `docs/trabajo/revision-us-14-no-disponibles.md` (modelo no declarado en el informe): APROBADO, sin hallazgos altos ni medios. Hallazgo 1 (baja): el commit `0e4205d` ("tests en rojo") no estuvo en rojo, los 4 tests pasaban sin código nuevo; lo declara el implementador. Hallazgo 2 (baja, sin problema): SQL parametrizado solo en tests. Detalle en `docs/evidencias/pr-us-14-no-disponibles.md`. | 4 tests de US-14 en `apps/api/src/routes/no-disponible.test.ts` (CA1 a CA4). Verdes desde `0e4205d`; no hay fase roja real. API: 141 tests en verde (19 ficheros) según la revisión; `npm run build` OK según el implementador (no ejecutado por el revisor). La web no tiene tests. | sin medir por historia (el libro no separa por US; total de la máquina 14.43 $ de 50 $ en la salida del 2026-12-03, ver `coste.md`) |

Notas:
- "Persona", "Vueltas" y modelo del escribano (Haiku 5.5) no están en ningún fichero: sin medir.
- `trazabilidad-auto.md`: `node packages/tools/trazabilidad.mjs` imprime `53/162 criterios con test` en esta ejecución (2026-12-03). La cifra anterior de US-15 era 42/162. Los CA1 a CA4 de US-14 aparecen con test en el fichero generado; la cifra no se desglosa por historia en la salida del script.
- `docs/evidencias/trazabilidad.md` no se modifica en esta historia: es el ejemplo de US-37 y ninguna historia posterior lo ha actualizado.

## Actualización US-41 (issue #52, rama `us-41-reportar-incidencia`)

Fila añadida al final del fichero, sin tocar las anteriores.

| US | Persona | Vueltas | Veredicto | Tests | Coste |
|---|---|---|---|---|---|
| US-41 · Reportar una incidencia sobre un vehículo (API) (issue #52, rama `us-41-reportar-incidencia`) | sin medir | sin medir (una sola revisión registrada, APROBADO; ningún fichero registra correcciones de implementación; `docs/trabajo/impl-us-41-reportar-incidencia.md` declara «Desviaciones: ninguna») | APROBADO en G3 (aceptado por una persona, según el encargo); G2 aprobado (`docs/trabajo/g2-us-41-reportar-incidencia.ok`); revisión `docs/trabajo/revision-us-41-reportar-incidencia.md`: APROBADO, sin hallazgos altos ni medios; 3 hallazgos de baja gravedad (ver `docs/evidencias/pr-us-41-reportar-incidencia.md`). Modelo del revisor no declarado en el informe. | 19 tests de US-41: 9 en `apps/api/src/domain/incidencias.test.ts` (1 de `TIPOS_INCIDENCIA`, 6 de gravedad por tipo, 1 de IN-002, 1 de `NO_ENCONTRADO`) y 10 en `apps/api/src/routes/incidencias.test.ts` (CA1 x2, CA2 x4, CA3, CA4, sin cabecera y tipo desconocido). En rojo en `68a9fa6`: 9 de ruta fallan por aserción (404 en lugar de 201 o 422) y CA4 pasa ya (la ruta no existe y el 404 genérico coincide); los 9 de dominio no se ejecutan (módulo inexistente). En verde en `78cf1d6`: API 160/160 en 21 ficheros y build OK según la revisión. Nota: `docs/trabajo/tests-us-41-reportar-incidencia.md` dice «8 tests de dominio»; el fichero tiene 9 y la revisión también dice 9. Detalle en `docs/trabajo/tests-us-41-reportar-incidencia.md`. | sin medir por historia (el libro no separa por US; total de la máquina 0.00 $ de 50 $ en la salida del 2026-12-03, 3 sesiones, ver `coste.md`) |

Notas:
- "Persona", "Vueltas" y modelo del escribano (Haiku 5.5) no están en ningún fichero: sin medir.
- `trazabilidad-auto.md`: `node packages/tools/trazabilidad.mjs` imprime `56/256 criterios con test` en esta ejecución (2026-12-03). El script registra US-41 CA1, CA3 y CA4 contra `apps/api/src/routes/incidencias.test.ts`, pero no detecta CA2 (el test está en un `it.each` con el identificador en la plantilla del título). La cifra no se desglosa por historia en la salida del script.

## Actualización US-24 (issue #29, rama `us-24-mantenimiento-excedidos`)

Fila añadida al final del fichero, sin tocar las anteriores.

| US | Persona | Vueltas | Veredicto | Tests | Coste |
|---|---|---|---|---|---|
| US-24 · Marcar préstamos excedidos desde el mantenimiento (issue #29, rama `us-24-mantenimiento-excedidos`) | sin medir | sin medir (una sola revisión registrada, APROBADO; ningún fichero registra correcciones de implementación) | APROBADO en G3 (aceptado según el encargo); revisión `docs/trabajo/revision-us-24-mantenimiento-excedidos.md` (modelo no declarado en el informe): APROBADO, sin hallazgos altos ni medios. Tres hallazgos bajos, detallados en `docs/evidencias/pr-us-24-mantenimiento-excedidos.md`: cobertura de horario de verano, alcance del diff contra `main` (incluye US-14) y supuesto de `inicio` en UTC. | 11 tests de US-24: 5 en `apps/api/src/domain/mantenimiento.test.ts` y 6 en `apps/api/src/routes/mantenimiento.test.ts` (CA1 a CA6). En rojo en `2249718` (11 fallos según el encargo; ningún fichero lo registra) y en verde en `10744a3`. API: 152 tests en verde (21 ficheros) según la revisión; `npm run build` OK. La web no tiene tests. No existe `docs/trabajo/tests-us-24-mantenimiento-excedidos.md`. | sin medir por historia (el libro no separa por US; total de la máquina 15.45 $ de 50 $ en la salida del 2026-12-03, ver `coste.md`) |

Notas:
- "Persona", "Vueltas" y modelo del escribano (Haiku 5.5) no están en ningún fichero: sin medir.
- `trazabilidad-auto.md`: `node packages/tools/trazabilidad.mjs` imprime `59/162 criterios con test` en esta ejecución (2026-12-03). La cifra anterior de US-14 era 53/162. Los CA1 a CA6 de US-24 aparecen con test en el fichero generado; la cifra no se desglosa por historia en la salida del script.
- La correspondencia de CA5 y CA6 que da el script (solo `routes/mantenimiento.test.ts`) difiere en CA6 de la de la revisión (también `domain/mantenimiento.test.ts`, CA1). La PR usa la de la revisión.

## Actualización US-20 (issue #25, rama `us-20-devolver`)

Fila añadida al final del fichero, sin tocar las anteriores.

| US | Persona | Vueltas | Veredicto | Tests | Coste |
|---|---|---|---|---|---|
| US-20 · Devolver un vehículo y finalizar el préstamo (issue #25, rama `us-20-devolver`) | sin medir | sin medir (una sola revisión registrada, APROBADO; ningún fichero registra correcciones de implementación) | APROBADO en G3 (aceptado según el encargo); revisión `docs/trabajo/revision-us-20-devolver.md` (modelo no declarado en el informe): APROBADO, sin hallazgos altos. **Hallazgo 3 (media) ABIERTO**: hasta US-21 nada valida titular, estación activa ni dock libre; la PR lleva aviso de NO FUSIONAR hasta que US-21 esté lista. Hallazgos 1, 2 y 4 (baja). Detalle en `docs/evidencias/pr-us-20-devolver.md`. | Tests de US-20 en `apps/api/src/routes/devolver.test.ts` (CA1 a CA5 y 2 de 422) y `apps/api/src/domain/devolucion.test.ts` (CA1 a CA5 y `validadoresDevolver` vacía); número total sin medir. En rojo en `887db58` (12 fallos según el encargo; ningún fichero lo registra) y en verde en `9cedb9e`. API: 154 tests en verde (21 ficheros) según la revisión; `npm run build` OK. La web no tiene tests. Detalle en `docs/evidencias/pr-us-20-devolver.md`. | sin medir por historia (el libro no separa por US; total de la máquina 17.30 $ de 50 $ en la salida del 2026-12-03, 2 sesiones, ver `coste.md`) |

Notas:
- "Persona", "Vueltas" y modelo del escribano (Haiku 5.5) no están en ningún fichero: sin medir.
- `trazabilidad-auto.md`: `node packages/tools/trazabilidad.mjs` imprime `75/256 criterios con test` en esta ejecución (2026-12-03). La cifra anterior de este fichero (US-24) era 59/162; el denominador del script ha cambiado. Los CA1 a CA5 de US-20 aparecen con test en el fichero generado; la cifra no se desglosa por historia en la salida del script.

## Actualización US-42 (issue #53, rama `us-42-validar-descripcion`)

Fila añadida al final del fichero, sin tocar las anteriores.

| US | Persona | Vueltas | Veredicto | Tests | Coste |
|---|---|---|---|---|---|
| US-42 · Validar la descripción de la incidencia (issue #53, rama `us-42-validar-descripcion`) | sin medir | sin medir (una sola revisión registrada, APROBADO; ningún fichero registra correcciones de implementación; `docs/trabajo/impl-us-42-validar-descripcion.md` declara «Sin desviaciones») | APROBADO en G3 (aceptado por una persona, según el encargo); G2 aprobado el 2026-12-03 (`docs/trabajo/g2-us-42-validar-descripcion.ok`); revisión `docs/trabajo/revision-us-42-validar-descripcion.md`: APROBADO, sin hallazgos altos ni medios; 2 hallazgos de baja gravedad (el recorte y los puntos de código Unicode vienen del contrato y no de la historia, duda D-6; `z.unknown()` en zod, sin fallo). Modelo del revisor no declarado en el informe. Detalle en `docs/evidencias/pr-us-42-validar-descripcion.md`. | 38 tests de US-42: 27 en `apps/api/src/domain/incidencias-descripcion.test.ts` y 11 en `apps/api/src/routes/incidencias-descripcion.test.ts`. En rojo en `1cdf1a9`: 34 fallan (todos los nuevos) y 4 ya pasaban (CA3 con «abcde», CA4 con 200 caracteres, tipo ALARMA con descripción inválida en la ruta, y vehículo inexistente en dominio). En verde en `80e5e20`: `npm test` 198/198 en 23 ficheros según la revisión; US-41 intacto. Detalle en `docs/trabajo/tests-us-42-validar-descripcion.md`. | sin medir por historia (el libro no separa por US; total de la máquina 0.00 $ de 50 $ en la salida del 2026-12-03, 3 sesiones, ver `coste.md`) |

Notas:
- "Persona", "Vueltas" y modelo del escribano (Haiku 5.5) no están en ningún fichero: sin medir.
- `trazabilidad-auto.md`: `node packages/tools/trazabilidad.mjs` imprime `61/256 criterios con test` en esta ejecución (2026-12-03). La cifra anterior de US-41 era 56/256. El script registra US-42 CA1 a CA5 contra `apps/api/src/routes/incidencias-descripcion.test.ts`; la cifra no se desglosa por historia en la salida del script.

## Actualización US-21 (issue #26, rama `us-21-validar-devolucion`)

Fila añadida al final del fichero, sin tocar las anteriores. La rama parte de US-20 (PR #79, borrador): fusionar #79 primero.

| US | Persona | Vueltas | Veredicto | Tests | Coste |
|---|---|---|---|---|---|
| US-21 · Validar la devolución: titular, estación operativa y dock libre (issue #26, rama `us-21-validar-devolucion`) | sin medir | sin medir (una sola revisión registrada, APROBADO; ningún fichero registra correcciones de implementación). Excepción de proceso: se reescribió el test `validadoresDevolver` de `apps/api/src/domain/devolucion.test.ts` (de US-20) con confirmación de Bogdan | APROBADO en G3 (aceptado según el encargo); revisión `docs/trabajo/revision-us-21-validar-devolucion.md` (modelo no declarado en el informe): APROBADO, sin hallazgos altos ni medios. Tres hallazgos de baja gravedad: falta test de `PRESTAMO_YA_FINALIZADO` frente a no titular (hallazgo 1, abierto); carrera no probable con `better-sqlite3` síncrono (hallazgo 2, sin acción); `docksLibres` devuelve 0 si la estación no existe (hallazgo 3, sin acción). Cierra el hallazgo 3 (media) de US-20. Detalle en `docs/evidencias/pr-us-21-validar-devolucion.md`. | 3 ficheros de tests nuevos: `apps/api/src/routes/validar-devolucion.test.ts` (CA1 a CA8), `apps/api/src/domain/validar-devolucion.test.ts` y `apps/api/src/domain/docks.test.ts`. En rojo en `f8a1f2a` (15 fallos según el encargo; ningún fichero lo registra y no existe `docs/trabajo/tests-us-21-validar-devolucion.md`). En verde tras `1fcc2a3`: 213 tests en 29 ficheros según la revisión; `npm run build` OK según la revisión. La web no tiene tests. | sin medir por historia (el libro no separa por US; total de la máquina 18.76 $ de 50 $ en la salida del 2026-12-03, 2 sesiones, ver `coste.md`) |

Notas:
- "Persona", "Vueltas" y modelo del escribano (Haiku 5.5) no están en ningún fichero: sin medir.
- `trazabilidad-auto.md`: `node packages/tools/trazabilidad.mjs` imprime `88/256 criterios con test` en esta ejecución (2026-12-03). La cifra anterior de este fichero (US-42) era 61/256. La salida no desglosa por historia, así que los CA1 a CA8 de US-21 que cuenta el script son sin medir.
- El test reescrito de US-20 (`validadoresDevolver`) es una excepción de proceso, no un cambio de alcance de US-20.

## Actualización E1 API: US-2 a US-4 y US-5, US-6, US-7, US-9 (issues #7, #8, #9, #10, #11, #12, #14; rama `us-e1-api`)

Filas añadidas al final del fichero, sin tocar las anteriores. Changes `us-2-3-4-estaciones` y `us-5-6-7-9-vehiculos`. US-8 (issue #13) no forma parte de estos changes y no tiene fila.

| US | Persona | Vueltas | Veredicto | Tests | Coste |
|---|---|---|---|---|---|
| US-2 · Mostrar la disponibilidad de cada estación (issue #7, rama `us-e1-api`) | sin medir | 1 revisión registrada, 0 correcciones registradas en ficheros (`docs/trabajo/impl-us-2-3-4-estaciones.md`: sin desviaciones, tests no editados) | APROBADO en G3 (aceptado por una persona, según el encargo); specs aprobadas en G2 (commit `e35a9ef`); revisión `docs/trabajo/revision-us-2-3-4-estaciones.md`: APROBADO, sin hallazgos altos ni medios; 1 hallazgo bajo (N+1 en el listado de estaciones). | 5 tests `[US-2] CA1` a `[US-2] CA5` en `apps/api/src/routes/estaciones-disponibilidad.test.ts`. En rojo en `5bc09e4`: el fichero da 13 fallos de 15 y 2 pasan por casualidad (US-4 CA4 y CA5); en verde en `efca11a`. `npm test` raíz: 26 ficheros y 215 tests en verde según la revisión. Detalle en `docs/trabajo/tests-us-2-3-4-estaciones.md`. | sin medir por historia (el libro no separa por US; total de la máquina 7.84 $ de 50 $ en la salida del 2026-12-03, ver `coste.md`) |
| US-3 · Calcular el semáforo de cada estación (issue #8, rama `us-e1-api`) | sin medir | 1 revisión registrada, 0 correcciones registradas en ficheros (mismo change que US-2) | APROBADO en G3 (aceptado por una persona, según el encargo); revisión `docs/trabajo/revision-us-2-3-4-estaciones.md`: APROBADO, sin hallazgos altos ni medios; LLENA prevalece sobre VACIA (R4). | 5 tests `[US-3] CA1` a `[US-3] CA5` en `apps/api/src/routes/estaciones-disponibilidad.test.ts`. En rojo en `5bc09e4` (los 5 fallan según el desglose de 13 fallos y las 2 casualidades indicadas en `docs/trabajo/tests-us-2-3-4-estaciones.md`); en verde en `efca11a`. Mismo fichero y mismas cifras de API que US-2. | sin medir por historia (ver fila de US-2 y `coste.md`) |
| US-4 · Consultar la ficha de una estación con sus vehículos (issue #9, rama `us-e1-api`) | sin medir | 1 revisión registrada, 0 correcciones registradas en ficheros (mismo change que US-2) | APROBADO en G3 (aceptado por una persona, según el encargo); revisión `docs/trabajo/revision-us-2-3-4-estaciones.md`: APROBADO, sin hallazgos altos ni medios; el 404 de ST-09 y ST-99 es `NO_ENCONTRADO` (D1). | 5 tests `[US-4] CA1` a `[US-4] CA5` en `apps/api/src/routes/estaciones-disponibilidad.test.ts`. En rojo en `5bc09e4`: CA1 a CA3 fallan; CA4 y CA5 pasan por casualidad porque el 404 genérico ya trae `NO_ENCONTRADO`. En verde en `efca11a`. | sin medir por historia (ver fila de US-2 y `coste.md`) |
| US-5 · Buscar vehículos con filtros combinables (issue #10, rama `us-e1-api`) | sin medir | 1 revisión registrada, 0 correcciones registradas en ficheros (`docs/trabajo/impl-us-5-6-7-9-vehiculos.md`: sin desviaciones, tests no editados) | APROBADO en G3 (aceptado por una persona, según el encargo); specs aprobadas en G2 (commit `e35a9ef`); revisión `docs/trabajo/revision-us-5-6-7-9-vehiculos.md`: APROBADO, sin hallazgos altos ni medios; 2 hallazgos bajos (ver `docs/evidencias/pr-us-e1-api.md`). | 6 tests `[US-5] CA1` a `[US-5] CA6` en `apps/api/src/routes/vehiculos.test.ts`. En rojo en `5bc09e4` (19 fallos de 20 en el fichero, 1 pasa por casualidad: US-9 CA3); en verde en `efca11a`. `npm test` raíz: 26 ficheros y 215 tests en verde según la revisión. Detalle en `docs/trabajo/tests-us-5-6-7-9-vehiculos.md`. | sin medir por historia (el libro no separa por US; total de la máquina 7.84 $ de 50 $, ver `coste.md`) |
| US-6 · Filtrar patinetes por batería mínima (issue #11, rama `us-e1-api`) | sin medir | 1 revisión registrada, 0 correcciones registradas en ficheros (mismo change que US-5) | APROBADO en G3 (aceptado por una persona, según el encargo); revisión `docs/trabajo/revision-us-5-6-7-9-vehiculos.md`: APROBADO, sin hallazgos altos ni medios; 422 `VALIDACION` para `bateriaMin` fuera de 0-100 (D6). | 6 tests `[US-6] CA1` a `[US-6] CA6` en `apps/api/src/routes/vehiculos.test.ts`. En rojo en `5bc09e4` (fallan; el fichero da 19 fallos); en verde en `efca11a`. Mismo fichero que US-5. | sin medir por historia (ver fila de US-5 y `coste.md`) |
| US-7 · Marcar los patinetes con batería baja como no reservables (issue #12, rama `us-e1-api`) | sin medir | 1 revisión registrada, 0 correcciones registradas en ficheros (mismo change que US-5) | APROBADO en G3 (aceptado por una persona, según el encargo); revisión `docs/trabajo/revision-us-5-6-7-9-vehiculos.md`: APROBADO, sin hallazgos altos ni medios; D12 (`reservable=false` fuera de DISPONIBLE) sin criterio que lo ejercite (hallazgo bajo). | 4 tests `[US-7] CA1` a `[US-7] CA4` en `apps/api/src/routes/vehiculos.test.ts`. En rojo en `5bc09e4` (fallan); en verde en `efca11a`. Mismo fichero que US-5. | sin medir por historia (ver fila de US-5 y `coste.md`) |
| US-9 · Excluir de la búsqueda lo no visible (EN_USO y estación inactiva) (issue #14, rama `us-e1-api`) | sin medir | 1 revisión registrada, 0 correcciones registradas en ficheros (mismo change que US-5) | APROBADO en G3 (aceptado por una persona, según el encargo); revisión `docs/trabajo/revision-us-5-6-7-9-vehiculos.md`: APROBADO, sin hallazgos altos ni medios; 422 antes que 404 (D11). | 4 tests `[US-9] CA1` a `[US-9] CA4` en `apps/api/src/routes/vehiculos.test.ts`. En rojo en `5bc09e4`: CA1, CA2 y CA4 fallan; CA3 pasa por casualidad porque el 404 genérico ya trae `NO_ENCONTRADO`. En verde en `efca11a`. | sin medir por historia (ver fila de US-5 y `coste.md`) |

Notas:
- "Persona", "Vueltas" (número de revisiones y correcciones solo consta en los ficheros indicados), la persona que aceptó G3 y el modelo del escribano (Haiku 5.5 según el encargo) no aparecen en ningún fichero del change: sin medir.
- Los informes de revisión no declaran el modelo del revisor: sin medir.
- Los commits de este lote (`e35a9ef`, `5bc09e4`, `efca11a`, `7cd9c20`) se titulan «US-2 a US-9», pero US-8 (issue #13) no está en los dos changes revisados: no hay revisión, tests ni fila para US-8 en este lote.
- `trazabilidad-auto.md`: `node packages/tools/trazabilidad.mjs` imprime `105/256 criterios con test` en esta ejecución (2026-12-03). La salida no desglosa por historia.

## Actualización US-22 (issue #27, rama `us-22-bateria-devolver`)

Fila añadida al final del fichero, sin tocar las anteriores. La rama parte de US-21 (PR #83, borrador), que parte de US-20 (PR #79, borrador): fusionar #79, después #83 y por último este PR.

| US | Persona | Vueltas | Veredicto | Tests | Coste |
|---|---|---|---|---|---|
| US-22 · Descontar la batería del patinete al devolver (issue #27, rama `us-22-bateria-devolver`) | sin medir | sin medir (una sola revisión registrada, APROBADO; ningún fichero registra correcciones de implementación) | APROBADO en G3 (aceptado según el encargo); revisión `docs/trabajo/revision-us-22-bateria-devolver.md` (modelo no declarado en el informe): APROBADO, sin hallazgos altos ni medios. Dos hallazgos de baja gravedad: falta test de que un rechazo por R7 a R9 deja la batería intacta (hallazgo 1); los tests no cambiaron tras `c6794d0` (hallazgo 2). Detalle en `docs/evidencias/pr-us-22-bateria-devolver.md`. | 5 criterios (CA1 a CA5) con test en `apps/api/src/routes/bateria-devolver.test.ts` y `apps/api/src/domain/bateria-viaje.test.ts`. En rojo en `c6794d0`: 12 fallos según el encargo (ningún fichero lo registra; no existe `docs/trabajo/tests-us-22-bateria-devolver.md`). API: 265 tests en 33 ficheros según la revisión; `npm run build` OK según la revisión. La web no tiene tests. | sin medir por historia (el libro no separa por US; total de la máquina 20.02 $ de 50 $ en la salida del 2026-12-03, 2 sesiones, ver `coste.md`) |

Notas:
- "Persona", "Vueltas" y modelo del escribano (Haiku 5.5) no están en ningún fichero: sin medir.
- Supuesto de R11: la fórmula usa los minutos ya redondeados hacia arriba. 09:10:00 a 09:12:30 son 3 minutos y gastan 1 punto (test de CA4).
- `trazabilidad-auto.md`: `node packages/tools/trazabilidad.mjs` imprime `128/256 criterios con test` en esta ejecución (2026-12-03). La cifra anterior de este fichero (US-21) era 88/256. Los CA1 a CA5 de US-22 aparecen con test en el fichero generado; la salida no se desglosa por historia.

## Actualización US-23 (issue #28, rama `us-23-excedido-devolver`)

Fila añadida al final del fichero, sin tocar las anteriores. La rama parte de `main`, que ya incluye US-22 (PR #86): no hay orden de fusión pendiente.

| US | Persona | Vueltas | Veredicto | Tests | Coste |
|---|---|---|---|---|---|
| US-23 · Marcar el exceso de 4 h al devolver (issue #28, rama `us-23-excedido-devolver`) | sin medir | sin medir (una sola revisión registrada, APROBADO; ningún fichero registra correcciones de implementación) | APROBADO en G3 (aceptado según el encargo); revisión `docs/trabajo/revision-us-23-excedido-devolver.md` (modelo no declarado en el informe): APROBADO, sin hallazgos altos ni medios. Dos hallazgos de baja gravedad: falta test de `excesoDesde` en horario de verano (hallazgo 1, abierto); tests de dominio con cast en lugar de tipo (hallazgo 2, estilo). Detalle en `docs/evidencias/pr-us-23-excedido-devolver.md`. | 5 criterios (CA1 a CA5) con test en `devolucion-excedido.test.ts` y `excedido-devolver.test.ts` (ruta completa no consta en la revisión). En rojo en `c212e4b`: 10 fallos según el encargo (ningún fichero lo registra; no existe `docs/trabajo/tests-us-23-excedido-devolver.md`). En verde en `c857fd9`: API 310 tests en 37 ficheros según la revisión; `npm run build` OK según la revisión. La web no tiene tests. | sin medir por historia (el libro no separa por US; total de la máquina 22.06 $ de 50 $ en la salida del 2026-12-03 15:45, 2 sesiones, ver `coste.md`) |

Notas:
- "Persona", "Vueltas" y modelo del escribano (Haiku 5.5) no están en ningún fichero: sin medir.
- Campo nuevo `prestamo.excesoDesde`: suposición de nombre, igual que en el mantenimiento (US-24). No confirmado.
- `trazabilidad-auto.md`: `node packages/tools/trazabilidad.mjs` imprime `133/256 criterios con test` en esta ejecución (2026-12-03). La cifra anterior de este fichero (US-22) era 128/256. El script registra US-23 CA1 a CA5 contra `devolucion-excedido.test.ts` y `excedido-devolver.test.ts`; la salida no se desglosa por historia.

## Actualización US-8 y US-25 (issues #13 y #30, rama `us-8-25-pantalla-flota`)

Filas añadidas al final del fichero, sin tocar las anteriores. Una fila por historia; comparten change y revisiones. Hashes de la línea de entrega: tests `23c35ac`, implementación `691c332`, revisión 1 `a56e691`, vuelta 1 `a4682cd`, revisión 2 `42f5619`.

| US | Persona | Vueltas | Veredicto | Tests | Coste |
|---|---|---|---|---|---|
| US-8 · Ver la flota: estaciones y vehículos con filtros (issue #13, rama `us-8-25-pantalla-flota`) | sin medir | 1 vuelta (revisión 1 con hallazgo medio SPEC-DESVIADA sobre el mensaje de éxito; corregido en `a4682cd`; revisión 2 APROBADO en `42f5619`) | APROBADO en revisión 2 (`docs/trabajo/revision-us-8-25-pantalla-flota.md`); G2 aprobado (`docs/trabajo/g2-us-8-25-pantalla-flota.ok`); G3 aceptado por una persona. Hallazgos bajos abiertos: sin test del mensaje de éxito (revisión 2, hallazgo 2); diff de `package-lock.json` sin auditar línea a línea (revisión 1, hallazgo 3, informativo). | 5 tests de US-8 (CA1 a CA5) en `apps/web/test/App.test.tsx`. En rojo en `23c35ac` (no carga `src/App`); en verde en `691c332` con vitest 5.1.2 (9/9 entre US-8 y US-25). Revisión 1: `npm test` raíz 28 ficheros y 253 tests en verde. Detalle en `docs/trabajo/tests-us-8-25-pantalla-flota.md`. | sin medir por historia (el libro no separa por US; total de la máquina 12.61 $ de 50 $ en la salida del 2026-12-03 15:44, ver `coste.md`) |
| US-25 · Ficha del vehículo: reservar y desbloquear con mensajes de error y éxito (issue #30, rama `us-8-25-pantalla-flota`) | sin medir | 1 vuelta (compartida con US-8: `a4682cd` corrige el mensaje de éxito) | APROBADO en revisión 2 (`docs/trabajo/revision-us-8-25-pantalla-flota.md`); G2 aprobado; G3 aceptado por una persona. Mismos hallazgos bajos que US-8; el mensaje de éxito de la ficha no tiene test. | 4 tests de US-25 (CA1 a CA4) en `apps/web/test/App.test.tsx`, mismo fichero y mismos commits que US-8. En rojo en `23c35ac`; en verde en `691c332` (9/9 con US-8). Detalle en `docs/trabajo/tests-us-8-25-pantalla-flota.md`. | sin medir por historia (ver fila de US-8 y `coste.md`) |

Notas:
- "Persona" (incluida la que aceptó G3), "Vueltas" por persona y el modelo del escribano (Haiku 5.5) no están en ningún fichero: sin medir.
- Discrepancia de hash: `docs/trabajo/revision-us-8-25-pantalla-flota.md` cita `e635521` como vuelta 1. Ese hash no está en la línea de entrega (`git log --ancestry-path 23c35ac..42e4d45` lista `a4682cd`, no `e635521`). Esta fila usa `a4682cd`. El informe no se ha modificado.
- Dependencia: `apps/web/package.json` sube `vitest` a `^5.1.2`, aprobado por una persona. Con vitest 3.2.7 fallaban 5 de 9 tests por matchers de jest-dom no registrados (`docs/trabajo/impl-us-8-25-pantalla-flota.md`).
- `trazabilidad-auto.md`: `node packages/tools/trazabilidad.mjs` imprime `119/256 criterios con test` en esta ejecución (2026-12-03). La salida no desglosa por historia.

## Actualización US-18 (issue #23, rama `us-18-caducar-reservas`)

Fila añadida al final del fichero, sin tocar las anteriores. Dependencia: US-19 (issue #24) depende de esta historia.

| US | Persona | Vueltas | Veredicto | Tests | Coste |
|---|---|---|---|---|---|
| US-18 · Caducar reservas y rechazar su desbloqueo (issue #23, rama `us-18-caducar-reservas`) | sin medir | sin medir (una sola revisión registrada, APROBADO; ningún fichero registra correcciones de implementación; `docs/trabajo/impl-us-18-caducar-reservas.md` declara «Desviaciones: ninguna») | APROBADO en G3 (aceptado según el encargo); spec aprobada en G2 (commit `4f6343b`); revisión `docs/trabajo/revision-us-18-caducar-reservas.md` (modelo no declarado en el informe): APROBADO, sin hallazgos altos ni medios. Hallazgo 1 (baja, abierto): desempate de `creada_en` ausente en la última reserva. Hallazgo 2 (informativo): el usuario no queda bloqueado de forma permanente. Límite conocido de R4 con reservas vencidas sin mantenimiento. Detalle en `docs/evidencias/pr-us-18-caducar-reservas.md`. | Tests de dominio en `apps/api/src/domain/caducar-reservas.test.ts` (13 según la revisión) y de rutas en `apps/api/src/routes/caducar-reservas.test.ts` (número sin medir); CA1 a CA6. En rojo en `6d83a96`: 19 fallos según el encargo; ningún fichero registra ese número (no existe `docs/trabajo/tests-us-18-caducar-reservas.md`). En verde en `6c60f4a`: API 322 tests en 37 ficheros según la revisión; `npm run build` OK según la revisión. La web no tiene tests. | sin medir por historia (el libro no separa por US; total de la máquina 23.89 $ de 50 $ en la salida del 2026-12-03, 2 sesiones, ver `coste.md`) |

Notas:
- "Persona", "Vueltas" y modelo del escribano (Haiku 5.5) no están en ningún fichero: sin medir.
- `trazabilidad-auto.md`: `node packages/tools/trazabilidad.mjs` imprime `143/256 criterios con test` en esta ejecución (2026-12-03). La cifra anterior de este fichero (US-25) era 119/256. Los CA1 a CA6 de US-18 aparecen con test en el fichero generado; la salida no se desglosa por historia.

## Actualización rediseño Gestalt US-8 y US-25 (issues #13 y #30, change `us-8-25-rediseno`)

Filas añadidas al final del fichero, sin tocar las anteriores. Una fila por historia; comparten change, tests y revisión. Hashes: tests en rojo `59ead3e`, implementación `659c985`, archivo del change `1375398`, revisión `a49120f`. Las dos issues ya están cerradas: el PR no lleva `Closes`.

| US | Persona | Vueltas | Veredicto | Tests | Coste |
|---|---|---|---|---|---|
| US-8 · Ver la flota, rediseño Gestalt (issue #13, cerrada; rama `us-8-25-pantalla-flota`) | sin medir | 1 revisión registrada, 0 correcciones registradas en ficheros (`docs/trabajo/impl-us-8-25-rediseno.md`: «Desviaciones: ninguna») | APROBADO en `docs/trabajo/revision-us-8-25-rediseno.md`, sin hallazgos altos ni medios; 2 hallazgos bajos (ficha sin `role="dialog"` ni cierre con Escape; estado escrito como texto en el chip). G3 aceptado por una persona («ha mejorado bastante»), según el encargo. G2: sin registro en ficheros. | 4 tests de US-8 en `apps/web/test/Rediseno.test.tsx` (saludo, tarjeta de estación, batería baja con barra, lista vacía). En rojo en `59ead3e`: 3 fallan por aserción (saludo, barra de estación, barra de batería); «Lista vacía» ya pasa sin cambios, así que no tiene fase roja. En verde según la revisión: web 14/14 en 2 ficheros (9 previos de `App.test.tsx` sin editar, más 5 nuevos); total 28 ficheros y 253 tests. El informe no registra el hash del commit en verde. Detalle en `docs/trabajo/tests-us-8-25-rediseno.md`. | sin medir por historia (el libro no separa por US; total de la máquina 13.53 $ de 50 $ en la salida del 2026-12-03 15:51, 3 sesiones, ver `coste.md`) |
| US-25 · Ficha del vehículo, rediseño Gestalt (issue #30, cerrada; rama `us-8-25-pantalla-flota`) | sin medir | igual que US-8 (mismo change y misma revisión) | APROBADO en la misma revisión que US-8; G3 aceptado por una persona («ha mejorado bastante»), según el encargo. Los hallazgos bajos de la ficha son los mismos que en US-8. | 1 test de US-25 en `apps/web/test/Rediseno.test.tsx` (`[US-25] Abrir y cerrar la ficha`, botón «Cerrar»). En rojo en `59ead3e` (sin botón «Cerrar»); en verde según la revisión, dentro de los 14/14. Detalle en `docs/trabajo/tests-us-8-25-rediseno.md`. | sin medir por historia (ver fila de US-8 y `coste.md`) |

Notas:
- "Persona" (incluida la que aceptó G3, sin nombre en ficheros), "Vueltas" por persona y el modelo del escribano (Haiku 5.5) no aparecen en ningún fichero: sin medir.
- La revisión no declara el modelo del revisor: sin medir.
- Verificación visual manual en `npm run dev` no realizada por el implementador (`docs/trabajo/impl-us-8-25-rediseno.md`); el contraste AA se eligió por diseño y no se midió con herramienta.
- `trazabilidad-auto.md`: `node packages/tools/trazabilidad.mjs` imprime `137/256 criterios con test` en esta ejecución (2026-12-03). La cifra anterior de este fichero era 119/256. La salida no desglosa por historia, así que la diferencia no se puede atribuir a este change: sin medir.

## Actualización US-43 (issue #54, rama `us-43-bateria-solo-patinetes`)

Fila añadida al final del fichero, sin tocar las anteriores.

| US | Persona | Vueltas | Veredicto | Tests | Coste |
|---|---|---|---|---|---|
| US-43 · BATERIA solo sobre patinetes (issue #54, rama `us-43-bateria-solo-patinetes`) | sin medir | sin medir (una sola revisión registrada, APROBADO; ningún fichero registra correcciones de implementación; `docs/trabajo/impl-us-43-bateria-solo-patinetes.md` declara «Sin desviaciones de la spec») | APROBADO en G3 (aceptado por una persona, según el encargo); G2 aprobado el 2026-12-03 (`docs/trabajo/g2-us-43-bateria-solo-patinetes.ok`); revisión `docs/trabajo/revision-us-43-bateria-solo-patinetes.md`: APROBADO, sin hallazgos altos ni medios; 5 hallazgos de baja gravedad, ninguno con corrección pendiente. Modelo del revisor no declarado en el informe. Detalle en `docs/evidencias/pr-us-43-bateria-solo-patinetes.md`. | 23 tests de US-43: 11 en `apps/api/src/routes/incidencias-tipo.test.ts` y 12 en `apps/api/src/domain/incidencias-tipo.test.ts`. En rojo en `71cd97b`: 4 fallan por aserción (CA1 en ruta, CA1 en dominio, texto del `message` y bici RESERVADA con BATERIA) y 19 ya pasaban. En verde en `0839ba3`: `npm test` 241/241 en 28 ficheros según la revisión. Detalle en `docs/trabajo/tests-us-43-bateria-solo-patinetes.md`. | sin medir por historia (el libro no separa por US; total de la máquina 0.00 $ de 50 $ en la salida del 2026-12-03, 3 sesiones, ver `coste.md`) |

Notas:
- "Persona", "Vueltas" y modelo del escribano (Haiku 5.5) no están en ningún fichero: sin medir.
- `trazabilidad-auto.md`: `node packages/tools/trazabilidad.mjs` imprime `78/256 criterios con test` en esta ejecución (2026-12-03). La cifra anterior era 75/256. El script registra US-43 CA1 a CA3 contra `apps/api/src/routes/incidencias-tipo.test.ts`; la cifra no se desglosa por historia en la salida del script.

## Actualización experiencia por pasos US-8 y US-25 (issues #13 y #30, change `us-8-25-experiencia`)

Filas añadidas al final del fichero, sin tocar las anteriores. Una fila por historia; comparten change, tests y revisión. Hashes: tests en rojo `c414135`, implementación `a3fe4b8`, corrección del fixture `49a3eb3`, revisión `58d6e42`, archivo del change `43cf3b1`. Las dos issues ya están cerradas: el PR no lleva palabra de cierre automático.

| US | Persona | Vueltas | Veredicto | Tests | Coste |
|---|---|---|---|---|---|
| US-8 · Portada de propósito y flujo en tres pasos plegables (issue #13, cerrada; rama `us-8-25-experiencia`) | sin medir | 1 bloqueo del test: el fixture sumaba 43 bicis y 16 patinetes frente a los 59 y 20 de la spec y del test; corregido en `49a3eb3` cambiando solo el fixture (confirmado por una persona). 1 revisión registrada, 0 correcciones de implementación registradas | APROBADO en revisión (`docs/trabajo/revision-us-8-25-experiencia.md`), sin hallazgos altos ni medios. Hallazgos bajos: `scrollIntoView?.()` sin test (1) y el paso 3 se pliega al cerrar la ficha, que la spec no dice (2). Spec aprobada en G2 (commit `112288c`). G3 aceptado por una persona. | 4 escenarios de US-8 en `apps/web/test/Experiencia.test.tsx` (resumen de la flota, plegar y desplegar un paso, pasos en orden, «Ver vehículos»). En rojo en `c414135`; en verde tras `a3fe4b8` y `49a3eb3` según la revisión: `npm test` 35 ficheros y 300 tests. Discrepancia: `docs/trabajo/impl-us-8-25-experiencia.md` habla de 3 tests nuevos y 18 de web; el mapa de tests lista 4. Número de tests en rojo: sin medir. Detalle en `docs/trabajo/tests-us-8-25-experiencia.md`. | sin medir por historia (el libro no separa por US; total de la máquina 15.98 $ de 50 $ en la salida del 2026-12-03, ver `coste.md`) |
| US-25 · Ficha del vehículo dentro del paso 3 «Reserva o desbloquea» (issue #30, cerrada; rama `us-8-25-experiencia`) | sin medir | igual que US-8 (mismo change y misma revisión) | APROBADO en la misma revisión que US-8; G3 aceptado por una persona. Hallazgos bajos: los de US-8 (el hallazgo 2 afecta a la ficha, que se pliega con el paso 3). | Sin tests nuevos propios. `apps/web/test/App.test.tsx` y `apps/web/test/Rediseno.test.tsx` sin cambios y en verde según la revisión (incluido `[US-25] Abrir y cerrar la ficha`). Sigue sin test el mensaje de éxito de la ficha (hallazgo previo). Detalle en `docs/trabajo/tests-us-8-25-experiencia.md`. | sin medir por historia (ver fila de US-8 y `coste.md`) |

Notas:
- "Persona" (incluida la que aceptó G3, sin nombre en ficheros) y el modelo del escribano (Haiku 5.5) no aparecen en ningún fichero: sin medir.
- La revisión no declara el modelo del revisor: sin medir.
- `trazabilidad-auto.md`: `node packages/tools/trazabilidad.mjs` imprime `142/256 criterios con test` en esta ejecución (2026-12-03). La cifra anterior de este fichero era 137/256. La salida no desglosa por historia: sin medir por criterio de este change.
## Actualización US-19 (issue #24, rama `us-19-orden-errores`)

Fila añadida al final del fichero, sin tocar las anteriores. Dependencia: esta historia depende de US-18 (PR #93, rama `us-18-caducar-reservas`); fusionar #93 antes.

| US | Persona | Vueltas | Veredicto | Tests | Coste |
|---|---|---|---|---|---|
| US-19 · Orden de las validaciones de reservar y desbloquear (issue #24, rama `us-19-orden-errores`) | sin medir | sin medir (una sola revisión registrada, APROBADO; ningún fichero registra correcciones de implementación; `docs/trabajo/impl-us-19-orden-errores.md` declara «Desviaciones: ninguna») | APROBADO en G3 (aceptado según el encargo); revisión `docs/trabajo/revision-us-19-orden-errores.md` (modelo no declarado en el informe): APROBADO, sin hallazgos altos ni medios. Historia de solo verificación: sin código de producción; el orden R1 a R6 ya existía. Hallazgos bajos: tests que nacen en verde (sin fase roja, coherente con la historia) y `Inicio.html` sin seguimiento, fuera del diff. | 6 tests de US-19 en `apps/api/src/routes/orden-errores.test.ts` (CA1 a CA6). Nacen en verde: no hay fase roja previa. API: 338 tests en verde (40 ficheros) según la revisión; `npm run build` EXIT=0. La web no se probó (falta jsdom en el equipo). No existe `docs/trabajo/tests-us-19-orden-errores.md` en las fuentes indicadas. | sin medir por historia (el libro no separa por US; total de la máquina 26.24 $ de 50 $ en la salida del 2026-12-03 16:07, ver `coste.md`) |

Notas:
- "Persona", "Vueltas" y modelo del escribano (Haiku 5.5) no están en ningún fichero: sin medir.
- `trazabilidad-auto.md`: `node packages/tools/trazabilidad.mjs` imprime `154/256 criterios con test` en esta ejecución (2026-12-03). La cifra anterior del encabezado de ese fichero era 148/256 (la última nota de este registro citaba 137/256); la diferencia no se explica con los ficheros. Los CA1 a CA6 de US-19 ya aparecen con test en el fichero generado (`apps/api/src/routes/orden-errores.test.ts`); la salida no se desglosa por historia.
- Hallazgos pendientes que filas anteriores asignaban a US-19 (R1 frente a R2 al reservar en US-13, R4 frente a R5 en US-16, R1 frente a R5 en US-17, R3 frente a R4 al desbloquear y R2 y R5 frente a R3 al reservar en US-15): la revisión de US-19 no los menciona por nombre. No se dan por cerrados en este fichero.
