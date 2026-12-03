VEREDICTO: APROBADO

Todos los escenarios de la spec y los criterios de la historia tienen un test que los ejercita de verdad. `npm test` (129/129) y `npm run build` terminan bien. No hay hallazgos de severidad alta. El código de producción cumple la spec, el design y el contrato. Quedan tres huecos de cobertura de severidad media (H1 a H3). Son el mismo patrón que en US-13 y US-16: cada test de orden comprueba un solo endpoint, pero tasks.md 2.2 está marcada como "al reservar y al desbloquear". Conviene que G3 los tenga en cuenta.

CRITERIOS:
- CA1 Reservar estando bloqueado (409 USUARIO_BLOQUEADO, B-004 sigue DISPONIBLE, sin reserva ni préstamo) → apps/api/src/routes/bloqueo.test.ts:31 `[US-15] CA1` → ok (lo mata la mutación d)
- CA2 Desbloquear estando bloqueado (409 USUARIO_BLOQUEADO, sin préstamo) → apps/api/src/routes/bloqueo.test.ts:45 `[US-15] CA2` → ok (lo mata la mutación e)
- CA3 La implementación por defecto no bloquea (201) → apps/api/src/routes/bloqueo.test.ts:58 `[US-15] CA3`, que usa makeTestApp sin `bloqueos`, y la unidad apps/api/src/domain/bloqueo.test.ts:11 → ok
- Un usuario no bloqueado no se ve afectado (u3 bloqueado, u1 reserva: 201) → apps/api/src/routes/bloqueo.test.ts:66 → ok
- El puerto recibe el usuario y el `ahora` del reloj inyectado → apps/api/src/routes/bloqueo.test.ts:75. Solo cubre reservar (H3) → ok
- Orden: el vehículo no disponible gana al bloqueo (R2 antes que R3, desbloquear P-003) → apps/api/src/routes/bloqueo.test.ts:91 → ok
- Orden: el bloqueo gana al límite de un vehículo (R3 antes que R4, reservar B-004) → apps/api/src/routes/bloqueo.test.ts:105 → ok
- Orden: el bloqueo gana a la batería (R3 antes que R5, desbloquear P-018) → apps/api/src/routes/bloqueo.test.ts:119 → ok
- Validador en unidad (true, false y sin campo; message no vacío) → apps/api/src/domain/bloqueo.test.ts:15, :21, :24 → ok

HALLAZGOS:
1. (media) No hay test del orden R3 antes que R4 al desbloquear.
   - El único test de ese orden (bloqueo.test.ts:105) usa reservar.
   - Mutación: invertí solo la lista de desbloquear (apps/api/src/domain/prestamos.ts:25 → `[..., sinPrestamoActivo, usuarioNoBloqueado, ...]`) y la suite siguió en verde, 129/129.
   - El código es correcto (prestamos.ts:25). La spec solo pide ese escenario al reservar (spec.md, "El bloqueo gana al límite de un vehículo"), así que está cubierta. Pero design.md fija el orden para las dos listas y tasks.md 2.2 marca como verificado "R3 antes que R4 … al reservar y al desbloquear".
2. (media) No hay test de los órdenes R2 antes que R3 ni R3 antes que R5 al reservar.
   - Los dos tests correspondientes (bloqueo.test.ts:91 y :119) usan desbloquear.
   - Mutación: con `[dentroDeServicio, usuarioNoBloqueado, vehiculoDisponible, ...]` solo en apps/api/src/domain/reservas.ts:21 la suite queda en 129/129.
   - Mutación: con `[..., bateriaSuficiente, usuarioNoBloqueado, sinPrestamoActivo]` solo en reservas.ts:21 (R5 antes que R3, manteniendo R3 antes que R4) también queda en 129/129.
   - El código es correcto. Lo que falta es cobertura, y la tarea 2.2 está marcada como hecha sin test que la respalde para reservar. Es el mismo patrón que H1 de US-16 y H1 de US-13.
3. (media) El test del reloj inyectado (bloqueo.test.ts:75) solo ejercita reservar.
   - Mutación f: cambié `estaBloqueado(usuarioId, now)` por `new Date()` solo en apps/api/src/domain/prestamos.ts:47 y no falla ningún test.
   - El código actual pasa bien `now` en reservas.ts:29 y en prestamos.ts:47.
   - Para E3 importa: el bloqueo depende de la fecha, y una regresión al desbloquear consultaría el reloj real.
4. (baja) Si `estaBloqueado` lanza una excepción, la respuesta es 500 `{code:"ERROR_INTERNO"}`.
   - Lo comprobé con un test temporal, que luego borré, sobre reservar y sobre desbloquear.
   - La transacción se revierte: no se crea reserva y B-004 sigue DISPONIBLE. Es fail-closed y seguro.
   - Ni el contrato ni el design lo documentan, y E3 debería saberlo.
5. (baja) Interfaz del puerto para E3.
   - `estaBloqueado(usuarioId, ahora): boolean` es síncrona (apps/api/src/domain/bloqueo.ts:6) y se llama dentro de `db.transaction` de better-sqlite3 (reservas.ts:26-29 y prestamos.ts:43-47). Sirve para una consulta síncrona a la misma BD. Una implementación asíncrona (que devuelva una Promise) no encaja: la Promise es truthy, `bloqueado` sería truthy y bloquearía a todo el mundo. El tipo lo impide al compilar, pero el contrato no lo dice de forma explícita.
   - El ejemplo de conexión del contrato (docs/trabajo/contrato-us-15-usuario-bloqueado.md:17-21) es coherente con server.ts:10 actual.
   - El puerto solo devuelve un booleano, así que el message es genérico y no lleva fecha de fin. Es una suposición del design.
6. (baja) Hay tres consultas por petición (actividad, bloqueo y luego las reglas). `estaBloqueado` se evalúa siempre, también cuando R1 o R2 ya fallan, porque el contexto se construye antes de runRules (reservas.ts:29 y prestamos.ts:47). No cambia el resultado, porque runRules devuelve el primer error, pero E3 debe saber que el puerto se consulta aunque el vehículo no esté disponible o se esté fuera de horario.
7. (baja) Hay dos detalles de calidad en los tests:
   - apps/api/src/domain/bloqueo.test.ts:8 construye el contexto con `as never` y se salta el tipado de CtxReservar y CtxDesbloquear (igual que H5 de US-16).
   - En apps/api/src/routes/index.ts:8 el import de `BloqueoUsuarios` va separado por una línea en blanco tras los imports de routers. Es solo cosmético.
8. (información, sin severidad) Retrocompatibilidad verificada:
   - `createApp` (app.ts:9, :14), `Deps` (routes/index.ts:10), `prestamosRouter` (routes/prestamos.ts:7, :12, :20) y las funciones de dominio aceptan `bloqueos` como parámetro opcional, con `sinBloqueos` por defecto (reservas.ts:25, prestamos.ts:42).
   - server.ts no se toca (`git diff origin/main...HEAD --stat` no lo lista).
   - Los 121 tests previos de US-11 a US-17, y del resto, siguen en verde sin pasar `bloqueos`.
   - En `desbloquearVehiculo` el puerto va en sexta posición, tras `generar`. Por eso la ruta pasa `undefined` (prestamos.ts:20). Es correcto, aunque algo frágil.
9. (información) Seguridad y alcance:
   - Sin SQL nuevo, porque el puerto no toca la BD en E2, y sin dependencias nuevas.
   - Sin secretos ni llamadas a IA en el producto.
   - No hay cambios fuera de lo que pide la historia.
   - `statusFor` da 409 a USUARIO_BLOQUEADO por defecto (domain/errors.ts:15), como dice la tabla de E2 (docs/epicas/E2.md:45).
   - Sin SPEC-DESVIADA: la spec, el design, el contrato y el código coinciden.

EVIDENCIA:
- `git log --oneline origin/main..HEAD`
  - 8bffa19 implementación, b619305 tests en rojo, 95bd6e7 spec G2. El orden es el esperado.
- `git diff b619305 HEAD -- apps/api/src/routes/bloqueo.test.ts apps/api/src/domain/bloqueo.test.ts apps/api/src/test/helpers.ts`
  - Vacío: los tests y helpers no cambiaron tras el commit en rojo.
- `git diff 95bd6e7 HEAD -- openspec/changes/us-15-usuario-bloqueado/`
  - Solo cambia tasks.md, y solo las casillas `[ ]`→`[x]`. spec.md, design.md y proposal.md están intactos.
- `npm run build`: exit 0. El build de la web con vite es correcto y el de la api compila.
- `npm test`: Test Files 18 passed (18), Tests 129 passed (129). Incluye routes/bloqueo.test.ts (8) y domain/bloqueo.test.ts (4). La web no tiene tests (passWithNoTests).
- Mutaciones sobre apps/api/src/domain/reservas.ts:21 y :29 y prestamos.ts:25 y :47. Cada una se restauró con `git checkout`, y `git status` final está limpio en apps/.
  - a) R3 y R4 invertidos en ambas listas → falla 1 test (bloqueo.test.ts:105). Solo en reservar → falla :105. **Solo en desbloquear → 129/129, sobrevive (H1).**
  - b) R3 y R5 invertidos en ambas, `[R5,R4,R3]` → fallan 3 (bloqueo :105, :119 y el de US-16 "R4 antes que R5"). Solo en reservar → falla :105, por el cambio relativo de R4. Solo en desbloquear → fallan 2 (:119 y el de US-16).
  - b') `[R5,R3,R4]`, es decir, solo R5 antes que R3 → **solo en reservar: 129/129, sobrevive (H2)**. Solo en desbloquear: fallan 2.
  - c) R2 y R3 invertidos en ambas → falla 1 (:91). **Solo en reservar → 129/129, sobrevive (H2).** Solo en desbloquear → falla :91.
  - d) Quitar la consulta del puerto en reservarVehiculo (`bloqueado: false`) → fallan 3 (CA1, puerto/reloj y R3 antes que R4).
  - e) Quitar la consulta del puerto en desbloquearVehiculo → fallan 2 (CA2 y R3 antes que R5).
  - f) `ahora` = `new Date()` en lugar de `now`: solo en reservar → falla 1 (:75). **Solo en desbloquear → 129/129, sobrevive (H3).** En ambas → falla 1.
- Prueba de excepción (test temporal apps/api/src/routes/zz-tmp-excepcion.test.ts, borrado después) con `estaBloqueado` que lanza:
  - reservar → 500 `{"code":"ERROR_INTERNO","message":"Error interno"}`
  - desbloquear → 500 igual
  - 0 reservas nuevas y B-004 sigue DISPONIBLE.
