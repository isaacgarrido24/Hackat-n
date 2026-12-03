VEREDICTO: APROBADO

CRITERIOS:
- CA1 Devolución correcta (200, B-001 DISPONIBLE en ST-05, BC-xxxx, 09:10 a 09:50, minutos 40, excedido false, FINALIZADO con destino ST-05) → apps/api/src/routes/devolver.test.ts CA1 (flujo real desbloquear y devolver, comprueba respuesta y filas en BD) y apps/api/src/domain/devolucion.test.ts CA1 (40 min exactos dan 40) → ok
- CA2 Redondeo hacia arriba (09:50:30 da 41) → devolver.test.ts CA2 y devolucion.test.ts CA2 → ok
- CA3 Devolver a las 22:30 → devolver.test.ts CA3 y devolucion.test.ts CA3 → ok
- CA4 Préstamo ya finalizado (409 PRESTAMO_YA_FINALIZADO, el vehículo y el préstamo no cambian) → devolver.test.ts CA4 (compara filas antes y después) y devolucion.test.ts CA4 → ok
- CA5 Préstamo inexistente (404 NO_ENCONTRADO con code y message) → devolver.test.ts CA5 y devolucion.test.ts CA5 → ok
- Extra del contrato: 422 VALIDACION sin cabecera y sin estacionId, sin cambios en BD → devolver.test.ts (2 tests) → ok
- validadoresDevolver exportada y vacía → devolucion.test.ts → ok

HALLAZGOS:
1. [baja] apps/api/src/domain/prestamos.ts:82-103. El orden coincide con el contrato: 422 (ruta, prestamos.ts:25-28), luego 404, luego PRESTAMO_YA_FINALIZADO, luego `runRules(validadoresDevolver)`, luego la escritura. Las 3 operaciones van en `db.transaction`; cualquier excepción hace rollback. No hay test que fuerce un fallo a medias, pero con FK activas (`foreign_keys = ON`, connection.ts:11) una estación inexistente falla en el primer UPDATE y no deja nada escrito. Sin cambio requerido.
2. [baja] Los dos tests de orden 404 y 409 por separado cubren el orden. Ningún test combina varias reglas, y hoy no hay ninguna regla en la lista.
3. [media, riesgo conocido y aceptado en design.md] Hasta US-21 nada valida titular, existencia de estación, estación activa ni docks libres. Vías de esta clase, todas dentro de US-21 (R7, R8, R9):
   a) Cualquier usuario (incluso con un X-Usuario-Id inexistente) puede finalizar el préstamo de otro. El `usuarioId` de la ruta no se usa.
   b) Una estación inexistente da error de FK. Es un 500 sin `code` de dominio, pero atómico: no se escribe nada.
   c) Se puede devolver a una estación inactiva (ST-09) o llena. El vehículo queda DISPONIBLE y la ocupación puede superar la capacidad. Es la vía con más impacto sobre los datos, porque corrompe de forma silenciosa la ocupación, aunque no es peor en seguridad que la a). Ningún escenario de US-20 la cubre.
   No encuentro ninguna vía más grave que estas tres. No hay escalada, inyección ni pérdida de datos. Mitigación: fusionar US-20 y US-21 seguidas, y no desplegar US-20 sola.
4. [baja] `PRESTAMO_YA_FINALIZADO` es un código nuevo fuera del contrato de la épica. Está marcado como pendiente de confirmar en G2, y la fusión sigue siendo decisión de la puerta humana. Sale 409 por el mapeo por defecto de `statusFor`.
5. Seguridad básica: SQL parametrizado en todas las consultas (`?`, sin concatenación). La entrada `estacionId` se valida como string no vacío. No hay secretos, ni dependencias nuevas (package.json y package-lock.json sin cambios), ni llamadas a IA. El reloj es inyectable (`now`). Las horas se guardan en ISO UTC, y no hay importes en esta historia. Sin hallazgos de severidad alta.
6. SPEC-DESVIADA: ninguna. La spec, design.md y el contrato coinciden con el código: respuesta con la forma del desbloqueo, minutos = ceil, `excedido` false y `validadoresDevolver` vacía.
7. Alcance: ok. No hay batería (US-22), exceso (US-23) ni R7, R8 y R9 (US-21), ni importe, ni cambios en web. El vehículo pasa a DISPONIBLE y `estacion_id` pasa al destino. La reserva y los otros datos del vehículo no se tocan. La batería se devuelve tal cual estaba. Solo se modifican `prestamos` y `vehiculos`.
8. Tests en rojo: `git diff --name-only 887db58..HEAD` solo lista prestamos.ts (dominio), routes/prestamos.ts, el contrato, impl y tasks.md. Ningún fichero de test cambió tras el commit en rojo.

EVIDENCIA:
- `git diff --name-only 887db58..HEAD` → apps/api/src/domain/prestamos.ts, apps/api/src/routes/prestamos.ts, docs/trabajo/contrato-us-20-devolver.md, docs/trabajo/impl-us-20-devolver.md, openspec/changes/us-20-devolver/tasks.md (ningún test)
- `npm run build` → OK (vite built, sin errores)
- `npm test` → 21 ficheros, 154 tests en verde en la API; web sin tests (`--passWithNoTests`, exit 0)
- Lectura del diff `origin/main...HEAD`: 12 ficheros, 384 inserciones y 1 borrado. Solo se tocan las rutas y el dominio de préstamos, más docs y openspec.
- Los ficheros sin seguimiento (Inicio.html y docs/evidencias/prompts-equipo.md) no forman parte del diff.
