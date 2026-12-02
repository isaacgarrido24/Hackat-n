VEREDICTO: APROBADO

CRITERIOS:
- CA1 El listado excluye la estación inactiva → "[US-1] CA1 ..." en apps/api/src/routes/estaciones.test.ts (200, 8 elementos, sin ST-09) → ok
- CA2 Una estación desactivada desaparece del listado → "[US-1] CA2 ..." (UPDATE activa=0 en ST-07, 200, 7 elementos, sin ST-07) → ok
- CA3 Orden por nombre con collation es-ES → "[US-1] CA3 ..." (toEqual con el orden exacto, Ágora y Área entre las A) → ok

HALLAZGOS:
1. baja, openspec/changes/us-1-listar-estaciones/specs/catalogo-estaciones/spec.md: la frase "No requiere cabecera X-Usuario-Id más allá de la validación general" es ambigua. El contrato dice que el middleware la valida, y en el código la ruta pasa por usuarioMiddleware (apps/api/src/app.ts), así que sin cabecera responde con el error común. Es coherente, pero la redacción de la spec podría confundir. No lo marco como SPEC-DESVIADA.
2. baja: ningún test comprueba que `activa` no se expone ni la forma exacta `{id, nombre, capacidad}`. Ningún CA lo exige. El código sí lo cumple en apps/api/src/routes/estaciones.ts:14, donde el map devuelve solo esos tres campos.
3. Sin hallazgos de severidad alta ni media.

Comprobaciones adicionales:
- Contrato: GET /api/estaciones, 200, array de {id, nombre, capacidad}, solo activa=1, orden es-ES, sin exponer `activa`. El código coincide.
- Seguridad: la ruta no recibe entrada (sin query ni body). El SQL es una sentencia fija sin interpolación. El diff no incluye secretos, dependencias nuevas (package.json y package-lock.json no cambian entre 4d09644 y 8cdc938) ni llamadas a IA.
- Alcance: el código de producción solo toca estaciones.ts, nuevo, y una línea de montaje en routes/index.ts. El resto son docs y openspec.
- Reglas transversales: no aplican importes ni horas. No hay lógica de varias reglas ni de reloj.
- Tests no modificados tras el commit "US-1: tests en rojo" (4d09644). `git diff --name-only 4d09644..8cdc938` no incluye estaciones.test.ts ni ningún otro fichero de test.

EVIDENCIA:
- `git diff --name-only 4d09644..8cdc938` → estaciones.ts, index.ts, docs y openspec. Ningún test.
- `npm test` (raíz) → api: 4 ficheros y 30 tests pasan, incluidos los 3 de estaciones.test.ts. web: sin tests, código 0 por `--passWithNoTests`.
- `npx tsc --noEmit -p apps/api` → sin errores.
