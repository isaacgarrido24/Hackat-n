VEREDICTO: APROBADO

CRITERIOS:
- CA1 Reserva de patinete disponible (201, P-002 RESERVADO, reserva ACTIVA de u1 con creadaEn 09:10 y expiraEn 09:20) → apps/api/src/routes/prestamos.test.ts:8 ("CA1 Reserva de un patinete disponible"), comprueba 201, estado en la respuesta y en BD, fila ACTIVA y fechas 08:10Z/08:20Z (09:10/09:20 Madrid) → ok
- Requisito "Duración 10 min" (spec) → prestamos.test.ts:23 (expiraEn = creadaEn + 10 min en la respuesta) y src/domain/reservas.ts:7 → ok
- CA2 Vehículo ya reservado por otro (409 VEHICULO_NO_DISPONIBLE, sin cambios) → prestamos.test.ts:32; comprueba que sigue una sola reserva de u1 y P-002 RESERVADO → ok
- CA3 Vehículo inexistente (404 con { code, message }, sin reserva) → prestamos.test.ts:46; el message contiene B-999, así que no es el 404 genérico de ruta → ok
- Extra del contrato: sin X-Usuario-Id, 422 VALIDACION, sin reserva → prestamos.test.ts:59 → ok

HALLAZGOS:
1. (baja) Contrato y test de "usuario inexistente → 422 VALIDACION": la ruta no lo trata, pero lo cubre el middleware src/http/usuario.ts:20-21, que ya lo cubre http.test.ts:25. Funciona, pero ningún test de US-11 ejercita ese caso del contrato.
2. (baja) apps/api/src/domain/reservas.ts:27: el id de reserva es `R-${COUNT+1}`. Si alguna vez se borran reservas, se pueden repetir ids. La clave primaria haría fallar el INSERT. Dentro de la transacción de better-sqlite3 no hay condición de carrera.
3. (baja) apps/api/src/domain/reservas.test.ts se añadió en el commit de implementación, no en el commit "tests en rojo". Es un fichero nuevo y no modifica ningún test previo. Es un test unitario de la tarea 1.1, así que no es una violación del punto 8.
4. (baja) El orden R1..R6 queda preparado en `validadoresReservar` con solo R2. Los validadores de US-13 a US-17 quedan fuera de alcance de esta historia, como es correcto.

Comprobaciones sin hallazgo:
- Los tests en rojo no se modificaron: `git diff 60835ef HEAD -- apps/api/src/routes/prestamos.test.ts` queda vacío. `--name-only` no lista prestamos.test.ts.
- Atomicidad: reservas.ts:19-41 envuelve lectura, validación, INSERT de la reserva y UPDATE del vehículo en `db.transaction`. Cualquier DomainError lanzado dentro hace rollback.
- Reloj inyectable: la ruta pasa `now()` (prestamos.ts:10) y el dominio no usa `new Date()` para el cálculo. Los tiempos se guardan en ISO UTC y los tests usan el reloj de prueba de 09:10 Madrid.
- Seguridad: SQL parametrizado con `?` en todas las consultas. `:id` no se interpola. X-Usuario-Id se resuelve contra la tabla `usuarios` en el middleware y la ruta exige `req.usuario`. No hay secretos, dependencias nuevas ni llamadas a IA.
- Contrato HTTP: 201 con `{vehiculo:{id,tipo,estacionId,estado,bateria}, reserva:{...}}`, 409 `VEHICULO_NO_DISPONIBLE`, 404 `NO_ENCONTRADO` (mapeado en errors.ts:14) y 422 `VALIDACION`, todo coincide con docs/trabajo/contrato-us-11-reservar.md y con la spec. No detecto SPEC-DESVIADA.
- Alcance: solo se tocan dominio de reservas, la ruta, una línea en routes/index.ts y documentación.

EVIDENCIA:
- `npm test` (raíz): apps/api 6 ficheros y 39 tests en verde (prestamos.test.ts 5/5, reservas.test.ts 4/4). apps/web no tiene tests (--passWithNoTests, código 0).
- `git diff 60835ef HEAD -- apps/api/src/routes/prestamos.test.ts`: sin salida.
- `git diff origin/main...HEAD --stat`: 14 ficheros, 300 inserciones, todas dentro del alcance.
- No ejecuté `npm run build` por separado. Me baso en el informe del implementador, que dice que terminó bien.
