VEREDICTO: APROBADO

CRITERIOS:
- CA1 Desbloqueo 22:05, 409 FUERA_DE_SERVICIO → apps/api/src/routes/horario.test.ts:36 `[US-13] CA1` (también comprueba que el estado no cambia y que no se crean reservas ni préstamos) → ok
- CA2 Reserva 06:59, 409 FUERA_DE_SERVICIO → apps/api/src/routes/horario.test.ts:40 `[US-13] CA2` (B-003 sigue DISPONIBLE y no hay reserva nueva) → ok
- CA3 Reserva 07:00, 201 → apps/api/src/routes/horario.test.ts:44 `[US-13] CA3` (comprueba RESERVADO y una fila más) → ok
- CA4 Desbloqueo 21:59, 201 → apps/api/src/routes/horario.test.ts:53 `[US-13] CA4` (comprueba EN_USO y un préstamo más) → ok
- CA5 Hora en Europe/Madrid, invierno 21:30 (20:30Z), 201 → apps/api/src/routes/horario.test.ts:62 `[US-13] CA5` → ok
- CA6 A las 22:00:00 exactas, 409 FUERA_DE_SERVICIO → apps/api/src/routes/horario.test.ts:68 `[US-13] CA6` → ok
- Spec "Hora local en verano" 21:30 CEST (19:30Z), 201 → apps/api/src/routes/horario.test.ts:72 → ok
- Spec "Hora local en verano" 22:30 CEST (20:30Z), 409 → apps/api/src/routes/horario.test.ts:78 → ok
- Spec "R1 antes que R2" (22:05, P-003 RESERVADO por u1, u2 desbloquea, FUERA_DE_SERVICIO y no VEHICULO_NO_DISPONIBLE) → apps/api/src/routes/horario.test.ts:82 → ok. Solo cubre desbloquear (ver hallazgo 1).
- Intervalo [07:00:00, 22:00:00) y unidad (límites, 21:59:59, verano, invierno, medianoche como hora 0) → apps/api/src/domain/horario.test.ts:7, :14, :17, :22, :25 → ok

HALLAZGOS:
1. (media) El orden R1 antes que R2 en `validadoresReservar` no lo cubre ningún test. apps/api/src/domain/reservas.ts:18 está bien (`[dentroDeServicio, vehiculoDisponible]`), pero el único test de precedencia (apps/api/src/routes/horario.test.ts:82) usa desbloquear. Lo comprobé con una mutación temporal, que deshice con `git checkout`: al invertir el orden en reservas.ts:18, los 91 tests de la api siguen en verde. Una regresión del orden de la tabla de E2 en reservar pasaría sin detectarse. El código es correcto; lo que falta es cobertura.
2. (baja) Ningún test del repositorio cubre los días de cambio de hora (último domingo de marzo y de octubre). Los comprobé con un script externo (/tmp/rev13/dst.ts) que llama a `dentroDeServicio` y `horaLocalMadrid` reales con TZ=UTC, America/New_York y Europe/Madrid. Todos los resultados son correctos:
   - 29-mar-2026: 04:59:59Z = 06:59:59 CEST, fuera; 05:00Z = 07:00 CEST, dentro; 19:59:59Z = 21:59:59, dentro; 20:00Z = 22:00, fuera; 01:00Z = 03:00 CEST, fuera.
   - 25-oct-2026: 05:59:59Z = 06:59:59 CET, fuera; 06:00Z = 07:00 CET, dentro; 20:59:59Z, dentro; 21:00Z = 22:00 CET, fuera; la hora 02:30 repetida (00:30Z y 01:30Z) cae fuera las dos veces.
   - Días anteriores (28-mar y 24-oct): límites correctos.
   - Milisegundos: 21:59:59.999, dentro; 06:59:59.999, fuera.
   El comportamiento es correcto, pero no hay ningún test de regresión en el repositorio que lo proteja.
3. (baja) Proceso: la spec, el design y tasks (openspec/changes/us-13-horario/*) se commitearon en 765a8af junto con la implementación, y no antes de los tests en rojo (cdb45cf). Aun así, docs/trabajo/g2-us-13-horario.ok existe y no encuentro divergencia entre la spec y la historia. Con el historial de git no puedo comprobar que la spec no se modificara después de G2.
4. (baja) Los tests de unidad apps/api/src/domain/horario.test.ts se añadieron después del commit de tests en rojo, en 765a8af, como prevén tasks 1.1 y 1.2 y docs/trabajo/tests-us-13-horario.md. `git diff cdb45cf HEAD -- apps/api/src/routes/horario.test.ts` sale vacío: el implementador NO modificó los tests en rojo. Ficheros de test añadidos después de cdb45cf: solo apps/api/src/domain/horario.test.ts.
5. (informativo) El 404 NO_ENCONTRADO se evalúa antes que R1 (apps/api/src/domain/reservas.ts:24-26 y apps/api/src/domain/prestamos.ts:41-44). Encaja con PA-5 y con el comportamiento ya existente. La regla se ejecuta dentro de `db.transaction` y antes de cualquier INSERT o UPDATE, así que un 409 no deja cambios. El 409 sale de `statusFor` (apps/api/src/domain/errors.ts:15), sin mapeo nuevo.

Sin SPEC-DESVIADA:
- apps/api/src/domain/horario.ts:7-13 usa Intl.DateTimeFormat con timeZone 'Europe/Madrid' y hourCycle 'h23', y la línea 19 aplica `% 24` como defensa.
- Las líneas 24-28 implementan el intervalo semiabierto en segundos: `s >= 25200 && s < 79200`.
- Usa el `now` inyectado y no `new Date()`.
- El validador es el primero en las dos listas: apps/api/src/domain/reservas.ts:18 y apps/api/src/domain/prestamos.ts:22.
- La devolución no cambia, como pide E2 ("se puede devolver después de las 22:00").
- El contrato docs/trabajo/contrato-us-13-horario.md (409 `FUERA_DE_SERVICIO`, `{ code, message }`, R1 antes que VEHICULO_NO_DISPONIBLE) coincide con el código y con la tabla de docs/epicas/E2.md:43-44.

Seguridad:
- No hay entradas nuevas. El único SQL nuevo está en los tests: los valores van parametrizados y la interpolación `${tabla}` de apps/api/src/routes/horario.test.ts:8 está limitada por tipo a 'reservas' | 'prestamos'.
- No hay dependencias nuevas: package.json, apps/api/package.json y package-lock.json no cambian.
- No hay secretos ni llamadas a IA en el diff.
- Alcance correcto: solo se tocan horario, las dos listas, tests y documentación. Los ficheros sin seguimiento Inicio.html y docs/evidencias/prompts-equipo.md no están en el diff.

EVIDENCIA:
- `git diff --stat origin/main...HEAD`: 14 ficheros, +321/-2. Código: domain/horario.ts (nuevo), domain/prestamos.ts y domain/reservas.ts (+1/-1 de lógica cada uno).
- `git diff cdb45cf HEAD -- apps/api/src/routes/horario.test.ts`: vacío.
- `git diff --name-only cdb45cf HEAD`: el único fichero de test que aparece es apps/api/src/domain/horario.test.ts.
- `npm test` (raíz): api con 12 ficheros y 91 tests superados; incluye routes/horario.test.ts 9/9, routes/desbloquear.test.ts 6/6 (US-12), domain/reservas.test.ts 4/4 y routes/prestamos.test.ts 5/5 (US-11 y US-12 sin regresión). web: sin tests, sale con código 0.
- `TZ=UTC npm test -w apps/api`: 91/91 superados. `TZ=America/New_York`: 91/91. `TZ=Asia/Tokyo`: 91/91.
- `npm run build` (raíz): api con tsc y salida 0; web con tsc --noEmit y vite build correctos.
- `TZ={UTC,America/New_York,Europe/Madrid} tsx /tmp/rev13/dst.ts`: 21 casos de límites y días de cambio de hora, todos con el resultado esperado e idénticos en las tres zonas.
- Mutación temporal: invertí el orden en apps/api/src/domain/reservas.ts:18, `npm test -w apps/api` dio 91/91 superados y restauré el fichero con `git checkout`. Confirma el hallazgo 1.
