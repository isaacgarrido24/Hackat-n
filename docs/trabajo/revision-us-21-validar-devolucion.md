VEREDICTO: APROBADO

CRITERIOS:
- CA1 Otro titular, 409 NO_ES_TITULAR → routes/validar-devolucion.test.ts CA1 (comprueba también que préstamo y vehículo no cambian) y domain/validar-devolucion.test.ts → ok
- CA2 Estación en obras ST-09, 409 ESTACION_NO_OPERATIVA → routes CA2 (sin cambios en BD) y unitario CA2 → ok
- CA3 Estación inexistente ST-99, 409 ESTACION_NO_OPERATIVA → routes CA3 y unitario con estacion=null → ok
- CA4 ST-07 llena (12 de 12), 409 ESTACION_LLENA → routes CA4 y docks.test.ts → ok
- CA5 ST-07 con 11 de 12, 200 y vehículo DISPONIBLE en ST-07 → routes CA5 y docks.test.ts (EN_USO no cuenta) → ok
- CA6 Orden R7 antes que R9 → routes CA6 → ok
- CA7 Orden R8 antes que R9 (ST-07 llena y con activa=0 por UPDATE en el test) → routes CA7 → ok
- CA8 Orden R7 antes que R8 → routes CA8 → ok
- Orden entre reglas → el test unitario fija `validadoresDevolver` como [soloTitular, estacionOperativa, estacionConDock] → ok

HALLAZGOS:
1. Severidad baja. Falta un test explícito de que un usuario distinto del titular recibe PRESTAMO_YA_FINALIZADO y no NO_ES_TITULAR. El orden está correcto en apps/api/src/domain/prestamos.ts:99-101: 404, luego FINALIZADO y después los validadores. El caso FINALIZADO solo está cubierto por el test de US-20 en devolver.test.ts:75. Es una laguna de cobertura, no un fallo de comportamiento.
2. Severidad baja. Una condición de carrera real no se puede probar en este entorno. El motivo es que better-sqlite3 es síncrono y `db.transaction` serializa todo: la lectura de estación, `docksLibres`, los validadores y los UPDATE ocurren en una sola transacción síncrona. No encuentro ninguna vía de carrera. La comprobación del dock y la escritura no se pueden intercalar con otra devolución.
3. Severidad baja, sin acción. `docksLibres` devuelve 0 si la estación no existe (apps/api/src/domain/docks.ts:5). No altera el resultado, porque R8 salta antes que R9.

Comprobaciones pedidas:
- **Tests en rojo:** `git diff --name-only f8a1f2a..HEAD` solo toca un fichero de test, apps/api/src/domain/devolucion.test.ts. Los tests de US-21 (docks.test.ts, validar-devolucion.test.ts y routes/validar-devolucion.test.ts) no cambiaron.
- **Excepción autorizada:** el cambio en `validadoresDevolver` es mínimo y legítimo. Solo cambia el título del `it` y se elimina `expect(...).toHaveLength(0)`. Se mantiene `Array.isArray(...)`. No debilita nada más: el resto de tests de US-20 está intacto, y el contenido de la lista queda fijado por el test unitario de US-21.
- **Orden de errores:** 404 NO_ENCONTRADO, 409 PRESTAMO_YA_FINALIZADO, y después R7, R8 y R9 por `runRules`. Todos devuelven 409, coincidente con el contrato. La validación 422 de la entrada (estacionId en el cuerpo) la hace la ruta antes de entrar al dominio.
- **Docks libres:** la consulta cuenta solo DISPONIBLE, RESERVADO y AVERIADO. EN_USO no cuenta, así que el propio vehículo devuelto a su estación de origen no ocupa dock. Lo cubre docks.test.ts.
- **Estación inexistente:** `estacion` es null, `estacionOperativa` da ESTACION_NO_OPERATIVA, con test.
- **Rechazo sin efectos:** los validadores corren antes de cualquier UPDATE y los tests CA1 a CA4 comparan la fila antes y después.
- **Hallazgo 3 de la revisión de US-20:** las tres vías abiertas están cerradas (titular, estación inexistente, estación inactiva o llena), cada una con test.
- **Seguridad:**
  - SQL parametrizado con `?` en todas las consultas nuevas.
  - Sin secretos ni llamadas a IA en el diff.
  - Sin dependencias nuevas, porque no se tocó ningún package.json.
  - La entrada se valida en la ruta (string no vacío).
  - Los importes no cambian en este change.
- **Alcance:** el diff contra us-20-devolver solo contiene docks.ts, prestamos.ts, los tests, la spec/OpenSpec y la documentación de US-21. No hay cambios fuera de la historia.
- **Spec y código:** coinciden con el contrato. No hay SPEC-DESVIADA.

EVIDENCIA:
- `git diff --name-only f8a1f2a..HEAD` lista, entre otros, devolucion.test.ts como único test modificado, y ese cambio es la excepción autorizada.
- `npm run build` terminó bien (vite build OK, tsc sin errores).
- `npm test`: 29 ficheros de test pasan y 213 tests pasan. El paquete web no tiene tests y sale con código 0 por `--passWithNoTests`.
- grep de secretos, fetch o IA sobre el diff: sin coincidencias.
