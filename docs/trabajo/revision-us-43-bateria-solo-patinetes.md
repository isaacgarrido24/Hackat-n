# Revisión independiente · US-43 bateria-solo-patinetes

(Respuesta del subagente `revisor-independiente`, guardada tal cual.)

VEREDICTO: APROBADO

CRITERIOS:
- CA1 (BATERIA sobre B-005 bici → 422 TIPO_NO_APLICABLE, sin incidencia) → apps/api/src/routes/incidencias-tipo.test.ts "[US-43] CA1" (comprueba status 422, code, message y que el total de filas no cambia); además el test de dominio incidencias-tipo.test.ts:42 (sin fila y message exacto) → ok
- CA2 (BATERIA sobre P-018 patinete → 201) → routes/incidencias-tipo.test.ts "[US-43] CA2" (201, tipo, vehiculoId, +1 fila); dominio incidencias-tipo.test.ts:61 → ok
- CA3 (CADENA sobre B-005 → 201) → routes/incidencias-tipo.test.ts "[US-43] CA3", más una prueba parametrizada con los demás tipos sobre bici → ok
- Orden de validación (Q-1) → tests en routes y en dominio: B-999 con BATERIA da 404; BATERIA sobre B-005 con descripción corta da DESCRIPCION_INVALIDA; tipo desconocido da 422 VALIDACION → ok
- Semilla (B-005 BICI, P-018 PATINETE) → test "[US-43] semilla" → ok

HALLAZGOS:
1. [baja] apps/api/src/domain/incidencias.ts:50-57. La implementación coincide con la spec, el diseño y el contrato. El orden queda así: cabecera y tipo (zod en routes/incidencias.ts) → R1 (validarDescripcion, línea 48) → 404 (línea 52) → R2 (líneas 54-56). No hay SPEC-DESVIADA.
2. [baja] No se añadió alcance de R3, R4 ni de estado del vehículo. El diff de código son 8 líneas en incidencias.ts, y routes/incidencias.ts no cambia. Los demás ficheros del diff son el contrato, el informe de implementación y tasks.md.
3. [baja] No se añadieron tests ni cambió ningún *.test.ts. `git diff 71cd97b HEAD --name-only` solo lista incidencias.ts, el contrato, impl-…md y tasks.md.
4. [baja] Seguridad: la consulta es `SELECT id, tipo FROM vehiculos WHERE id = ?` y el INSERT usa `?` (parametrizado). El diff no trae secretos, dependencias nuevas ni llamadas a IA. El `message` coincide con el contrato y con el test. TIPO_NO_APLICABLE ya estaba mapeado a 422 en errors.ts, según el diseño.
5. [baja] R2 se aplica con `vehiculo.tipo !== 'PATINETE'`, así que cualquier tipo desconocido se rechaza. Es la decisión documentada en el diseño (Q-4: aplica sea cual sea el estado del vehículo).

EVIDENCIA:
- `git diff 71cd97b HEAD --stat`: 4 ficheros cambiados (incidencias.ts, contrato, impl, tasks.md); ningún *.test.ts.
- `npm run build`: api (tsc --noEmit) y web (tsc + vite build) terminan sin errores.
- `npm test` (api): 28 ficheros de test y 241 tests pasan, 0 fallos. Web: sin tests (`--passWithNoTests`), código de salida 0.
- No modifiqué nada.
