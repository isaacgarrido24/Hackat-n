VEREDICTO: APROBADO

CRITERIOS:
- CA1 (09:21 caduca, P-002 vuelve a DISPONIBLE) → routes/caducar-reservas.test.ts "CA1" + domain "CA1" (devuelve {id, vehiculoId, expiraEn}) → ok
- CA2 (09:15 sigue ACTIVA y RESERVADO) → routes "CA2" + domain "CA2" → ok
- CA3 (CADUCADA con vehículo DISPONIBLE: 409 RESERVA_CADUCADA sin cambios) → routes "CA3" + domain "CA3" → ok
- CA4 (09:21 sin mantenimiento previo: 409 RESERVA_CADUCADA) → routes "CA4" + domain "CA4" → ok
- CA5 (09:19:59 vigente: 201, reserva CONSUMIDA) → routes "CA5" + domain "CA5" + domain "09:19:59 no caduca" → ok
- CA6 (09:20:00 exactas: caducada, 409) → routes "CA6" + domain "CA6" + domain "09:20:00 sí caduca" → ok
- Extra: sin reserva previa no bloquea, CONSUMIDA no bloquea, R6 es el último validador, segunda ejecución devuelve [], vehículo ya no RESERVADO no vuelve a DISPONIBLE, CONSUMIDA no se toca → tests en domain y routes → ok

HALLAZGOS:
1. Severidad baja. apps/api/src/domain/prestamos.ts:57. La "última reserva" se ordena por `creada_en DESC` y no hay desempate. Si dos reservas del mismo usuario y vehículo tuvieran el mismo `creada_en` (mismo milisegundo, por ejemplo con reloj fijo en tests), el resultado sería indeterminado. Con reloj real no ocurre. No bloquea.
2. Informativo. El usuario nunca queda bloqueado de forma permanente. Una reserva CADUCADA solo afecta al desbloqueo directo sobre ese vehículo. Una nueva reserva crea una fila ACTIVA con `creada_en` posterior, que pasa a ser la "última". `reservar` no se tocó y no consulta la reserva caducada. Si el mantenimiento aún no ha corrido, el vehículo sigue RESERVADO y `reservar` falla con VEHICULO_NO_DISPONIBLE hasta que corra. Es el comportamiento previo, no una regresión.

Comprobaciones pedidas:
- Tests intactos desde 6d83a96: `git diff --name-only 6d83a96..HEAD` lista solo mantenimiento.ts, prestamos.ts, routes/mantenimiento.ts, contrato, impl y tasks.md. Ningún `*.test.ts` cambió.
- Vigencia exacta: se compara con `getTime()` en ms. `caducarReservas` usa `<=` y `reservaNoCaducada` usa `now >= expira_en`. Ambas son coherentes con la spec (09:19:59 vigente, 09:20:00 caducada) y no comparan cadenas.
- `caducarReservas` va dentro de `db.transaction`. `UPDATE vehiculos ... WHERE estado='RESERVADO'` no revierte un EN_USO. `UPDATE reservas ... WHERE estado='ACTIVA'` hace que sea idempotente. SQL parametrizado con `?`.
- `reservaNoCaducada` es el último elemento de `validadoresDesbloquear`, tras `bateriaSuficiente`. Hay un test que lo verifica. Sin reserva (null) o con reserva CONSUMIDA devuelve null.
- Sin efectos secundarios al rechazar: el error se lanza antes del INSERT y del UPDATE a CONSUMIDA. Los tests CA3 y CA4 comprueban que no cambia nada.
- Handler: `{ marcados: marcarExcedidos(db, t), caducadas: caducarReservas(db, t) }` con un único `now()`. `marcados` se conserva como en US-24.
- Alcance: no se tocaron reservas.ts ni devolver. El orden de US-19 solo recibe el nuevo validador al final. No hay dependencias nuevas ni llamadas a IA.
- Seguridad: no hay secretos en el diff. `ultimaReserva` se obtiene con parámetros ligados. `usuarioId` y `vehiculoId` siguen el flujo existente. No hay entrada nueva sin validar, porque el endpoint de mantenimiento no recibe cuerpo.
- Spec y contrato coinciden con el código (HTTP 409, code RESERVA_CADUCADA). No hay SPEC-DESVIADA.
- Nota menor: `Inicio.html` aparece sin seguimiento en el árbol de trabajo. No forma parte del diff.

EVIDENCIA:
- `npm run build` → OK (vite built, 26 módulos).
- `npm test` → api: 37 ficheros, 322 tests, todos pasan (caducar-reservas.test.ts de dominio: 13 tests). web: sin tests (`--passWithNoTests`), exit 0.
- `git diff --name-only 6d83a96..HEAD` → ningún fichero de test modificado.
