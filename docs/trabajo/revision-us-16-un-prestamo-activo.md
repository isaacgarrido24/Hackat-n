VEREDICTO: APROBADO

Todos los criterios tienen un test que los comprueba de verdad, `npm test` y `npm run build` pasan y no hay hallazgos de severidad alta. Hay dos hallazgos de severidad media: H1 (falta un test de orden al reservar, aunque las tareas lo dan por hecho) y H2 (si el campo `actividad` falta, la regla deja pasar). Conviene tenerlos en cuenta en G3.

CRITERIOS:
- CA1, reservar B-002 con B-001 en préstamo EN_CURSO, da 409 PRESTAMO_ACTIVO sin cambios → apps/api/src/routes/prestamo-activo.test.ts:30 → ok (falla si se quita `actividad` en reservarVehiculo, mutación c1)
- CA2, desbloquear B-002 con reserva ACTIVA sobre P-002, da 409 PRESTAMO_ACTIVO sin cambios → prestamo-activo.test.ts:44 → ok (falla si se quita `actividad` en desbloquearVehiculo, mutación c2)
- CA3, con el préstamo FINALIZADO se puede desbloquear (201) → prestamo-activo.test.ts:59 → ok (falla si se quita el filtro `estado='EN_CURSO'`, mutación e)
- CA4, otro usuario no se ve afectado (201) → prestamo-activo.test.ts:69 → ok (falla si se quita el filtro por usuario, mutación f)
- CA5, la reserva propia del mismo vehículo no cuenta (201) → prestamo-activo.test.ts:79 y actividad.test.ts:17 → ok (falla si se quita la excepción del mismo vehículo, mutación d; también fallan 2 tests de US-12)
- Orden R2 antes que R4 al desbloquear (VEHICULO_NO_DISPONIBLE) → prestamo-activo.test.ts:88 → ok (falla si se invierten R2 y R4, mutación b)
- Orden R2 antes que R4 al reservar → prestamo-activo.test.ts:102 → ok (mutación b)
- Orden R4 antes que R5 al desbloquear (P-018 al 19 % da PRESTAMO_ACTIVO) → prestamo-activo.test.ts:116 → ok (mutación a)
- Validador sinPrestamoActivo, 5 casos unitarios → apps/api/src/domain/actividad.test.ts:11-25 → ok

HALLAZGOS:
1. (media) No hay test del orden R4 antes que R5 al reservar. Se invirtió solo la lista de reservar (apps/api/src/domain/reservas.ts:20 → `[..., bateriaSuficiente, sinPrestamoActivo]`) y la suite siguió en verde: 117/117 (mutación a1). La spec solo pide ese escenario al desbloquear (spec.md:47-50), así que la spec está cubierta. Pero design.md exige "después de R2 y antes de R5 en las dos listas" y tasks.md 2.2 marca como verificado "R4 antes que R5, al reservar y al desbloquear". Esa tarea está marcada como hecha sin un test que la respalde.
2. (media) La regla deja pasar si el contexto no trae el campo opcional `actividad` (apps/api/src/domain/actividad.ts:19, `if (!actividad) return null;`). Hoy los dos caminos de producción lo pasan siempre: reservas.ts:28 y prestamos.ts:46 calculan `actividadDeUsuario(db, usuarioId)` dentro de `db.transaction` y antes de `runRules`. Son los únicos que llaman a validadoresReservar y validadoresDesbloquear fuera de los tests (lo comprobé con grep). Las mutaciones c1 y c2 demuestran que los tests de integración detectan si se olvida en cualquiera de los dos. El riesgo es futuro: un camino nuevo que construya el contexto compilaría sin `actividad` y saltaría R4 en silencio. Además actividad.test.ts:23 fija ese comportamiento como el esperado. Es una decisión del design (design.md, Decisions y Risks), no una desviación.
3. (baja) CA5 dice "son las 09:15", pero el test (prestamo-activo.test.ts:79-86) usa el reloj por defecto, 09:10 en Europe/Madrid (apps/api/src/clock.ts DEFAULT_TEST_NOW). La reserva que crea el test caduca a las 09:15 en Madrid (08:15Z, prestamo-activo.test.ts:26). Hoy no cambia el resultado. Cuando llegue US-18 (R6), el test a las 09:10 no comprobará el límite de las 09:15 que describe el escenario. El título del test promete 09:15 y no lo cumple.
4. (baja) Carreras: better-sqlite3 es síncrono y la lectura de la actividad, las validaciones y las escrituras van en la misma `db.transaction`, así que en un solo proceso no puede colarse otra petición en medio. No hay ninguna restricción en la base de datos (por ejemplo, un índice único parcial) que impida dos préstamos EN_CURSO por usuario si hubiera varios procesos. Lo anoto como límite conocido; la historia no lo pide.
5. (baja) actividad.test.ts:8 construye el contexto con `as never`. Así se salta el tipado de `CtxReservar` y `CtxDesbloquear`: si cambia la interfaz, el test no lo detectaría al compilar.
6. Sin hallazgos en el resto:
   - Seguridad:
     - SQL parametrizado con `?` en actividad.ts:10-11.
     - Sin secretos ni dependencias nuevas y sin llamadas a IA.
   - El código coincide con la spec:
     - Préstamo EN_CURSO bloquea.
     - Una reserva ACTIVA sobre otro vehículo bloquea; la del mismo vehículo no.
     - FINALIZADO no cuenta y cada usuario va por separado.
   - El HTTP es correcto: 409 sale de `statusFor` por defecto (errors.ts:15) con `{ code, message }`, como dice el contrato.
   - El orden de las listas es [dentroDeServicio, R2, sinPrestamoActivo, bateriaSuficiente] (reservas.ts:20, prestamos.ts:24), según la tabla de E2. R3 aún no existe.
   - Alcance: solo se tocan actividad.ts, reservas.ts, prestamos.ts y los documentos del change.
   - Ningún hallazgo `SPEC-DESVIADA`.

EVIDENCIA:
- `git log --oneline origin/main..HEAD` → f28c243 (spec G2), c393988 (tests en rojo), c77e25d (implementación). El orden es el esperado.
- `git diff c393988 HEAD -- apps/api/src/routes/prestamo-activo.test.ts apps/api/src/domain/actividad.test.ts` → vacío. `git diff --name-only c393988..HEAD` no incluye ningún test.
- `git diff f28c243 HEAD -- openspec/changes/us-16-un-prestamo-activo/specs openspec/changes/us-16-un-prestamo-activo/design.md` → vacío.
- `npm test` → api: 16 ficheros, 117/117 passed (incluye US-11 a US-17); web: no tiene tests, sale con código 0.
- `npm run build` → OK (vite build sin errores).
- Mutaciones (todas restauradas con `git checkout`; árbol limpio al final salvo los dos ficheros sin seguimiento que ya estaban):
  - a) R5 antes que R4 en las dos listas → 1 fallo ("R4 antes que R5", :116).
  - a1) R5 antes que R4 solo en reservar → 0 fallos, 117/117: sobrevive (hallazgo 1).
  - b) R4 antes que R2 en las dos listas → 2 fallos (:88 y :102).
  - c1) sin `actividad` en reservarVehiculo → 1 fallo (CA1).
  - c2) sin `actividad` en desbloquearVehiculo → 2 fallos (CA2 y R4 antes que R5).
  - d) quitar la excepción del mismo vehículo → 4 fallos (CA5, US-12 CA2, desbloquearVehiculo de US-12 y el unitario).
  - e) contar préstamos FINALIZADO → 1 fallo (CA3).
  - f) no filtrar préstamos por usuario → 1 fallo (CA4).
