VEREDICTO: APROBADO

CRITERIOS
- CA1 (PINCHAZO en B-003 y FRENOS en B-005 devuelven 201 y GRAVE) → routes/incidencias.test.ts, it.each "CA1" (2 casos) → ok
- CA2 (BATERIA/P-018, LUCES/B-004, CADENA/B-005, OTRO/B-006 devuelven 201 y LEVE) → routes/incidencias.test.ts, it.each "CA2" (4 casos) → ok
- CA3 (LUCES en B-004 por u1: 201 con todos los campos; id IN-002, creadaEn 2026-12-01T08:10:00.000Z, resueltaEn null, estado ABIERTA, y fila persistida) → routes/incidencias.test.ts "CA3", más domain/incidencias.test.ts "crea la incidencia IN-002 ..." → ok
- CA4 (B-999 inexistente: 404 NO_ENCONTRADO con message, sin crear incidencia) → routes/incidencias.test.ts "CA4", más el test de dominio "vehículo inexistente lanza NO_ENCONTRADO" → ok
- Escenarios de la spec: los 5 quedan cubiertos por los tests anteriores. Los de gravedad también tienen test de dominio (gravedadDeTipo, 6 casos, y TIPOS_INCIDENCIA) → ok
- Decisiones Q-3 (sin cabecera: 422 VALIDACION) y Q-4 (tipo desconocido: 422 VALIDACION) → tests propios en routes/incidencias.test.ts → ok
- Q-1 (id IN-NNN, siguiente al máximo), Q-2 (ISO UTC), Q-5 (se valida la forma antes de buscar el vehículo) y Q-6 (sin comprobación de rol ni de estado del vehículo) → implementados tal cual en el código. Q-1 y Q-2 los ejercita CA3. Q-5 y Q-6 no tienen test directo (ver hallazgo 2).

HALLAZGOS
1. (baja) apps/api/src/domain/incidencias.ts:36-37. El id se calcula con MAX(CAST(SUBSTR(id,4))) dentro de db.transaction, como pedía el criterio. Es correcto. Solo advierto que depende de que todos los ids sigan el patrón IN-NNN. No es un defecto.
2. (baja) Q-5 (orden 422 antes que 404) y Q-6 (vehículo AVERIADO o rol OPERARIO) no tienen test específico. La spec no los exige como escenario. El código sí los cumple: apps/api/src/routes/incidencias.ts:16-18 hace el parse de zod antes de llamar al dominio, y no hay comprobación de rol ni de estado.
3. (baja) El 422 por forma devuelve en message los mensajes de zod, vía apps/api/src/http/errores.ts:13. Es el comportamiento común de la base y no filtra datos internos. El 404 solo incluye el id que envió el cliente.

Resto de comprobaciones, sin hallazgos:
- Contrato: el contrato coincide con el código (ruta, cuerpo, 201, 404, 422), con el ejemplo semilla IN-002 y con B-003, B-004 y P-018.
- Seguridad: SQL parametrizado con `?`; el cuerpo se valida con zod; no hay secretos, dependencias nuevas ni llamadas a IA.
- Reloj: se inyecta como `now: Date` y el dominio no llama a `Date.now()`.
- Alcance: no hay R1 a R4 ni cambio de estado del vehículo. Los ficheros de código tocados son solo incidencias.ts (dominio), incidencias.ts (router) y una línea en routes/index.ts.
- Otros ficheros: también cambian tasks.md y los docs de contrato e impl; es esperable.
- Tests sin editar: `git diff 68a9fa6 HEAD --name-only` solo lista ficheros de apps/api (dominio, router, index.ts), docs y tasks.md. No aparece ningún `*.test.ts`, así que los tests no se tocaron tras el commit en rojo.
- G2: existe docs/trabajo/g2-us-41-reportar-incidencia.ok.
- git status limpio.

EVIDENCIA
- `git diff 68a9fa6 HEAD --name-only | grep test` → sin salida. Tests intactos.
- `npm run build` (raíz) → api `tsc --noEmit` sin errores; web `tsc --noEmit && vite build` termina con "✓ built in 880ms".
- `npm test` (raíz) → api: Test Files 21 passed (21), Tests 160 passed (160). incidencias.test.ts de rutas: 10 tests ok; incidencias.test.ts de dominio: 9 tests ok. web: "No test files found, exiting with code 0" (--passWithNoTests), sin fallo.

Ficheros revisados:
- apps/api/src/domain/incidencias.ts
- apps/api/src/routes/incidencias.ts
- apps/api/src/routes/index.ts
- apps/api/src/http/errores.ts
