# Revisión independiente · US-42 validar-descripcion

(Respuesta del subagente `revisor-independiente`, guardada tal cual.)

VEREDICTO: APROBADO

CRITERIOS:
- CA1 ("mal" en B-005, tipo OTRO → 422 DESCRIPCION_INVALIDA, sin incidencia) → apps/api/src/routes/incidencias-descripcion.test.ts:12 → ok
- CA2 (sin descripcion → 422 DESCRIPCION_INVALIDA, no VALIDACION) → routes/incidencias-descripcion.test.ts:22 → ok
- CA3 ("abcd" → 422; "abcde" → 201) → routes/incidencias-descripcion.test.ts:31 y :38 → ok
- CA4 (200 caracteres → 201) → routes/incidencias-descripcion.test.ts:45 → ok
- CA5 (201 caracteres → 422 y sin incidencia creada) → routes/incidencias-descripcion.test.ts:52 → ok
- Escenarios de la spec (corta, ausente, 4, 201, 5, 200) → mismos tests, y la spec coincide con el código → ok
- Orden tipo → R1 → vehículo → routes test :86 (B-999 con descripción inválida da 422, no 404), :95 (tipo desconocido da 422 VALIDACION) y domain test :117 y :124 → ok
- Extras (recorte, solo espacios, no cadena, Unicode por puntos de código) → routes tests :61, :70, :79 y domain tests :69-:93 → ok, coherentes con el contrato

HALLAZGOS:
1. [baja] apps/api/src/domain/incidencias.ts:25-41. El recorte (trim) y los puntos de código Unicode salen del contrato y no de la historia. La historia deja el trim como duda D-6 (docs/trabajo/historias-E4.md:803). Está decidido en el contrato y cubierto por tests. Conviene que el humano confirme la decisión en G3.
2. [baja] apps/api/src/routes/incidencias.ts:9. `descripcion: z.unknown().optional()` hace que zod ya no valide ese campo. La validación pasa íntegra a `validarDescripcion`, que sí valida tipo, longitud y recorte. No es un fallo. La entrada queda controlada.

Comprobaciones sin hallazgo:
- Alcance: el diff de código toca solo `validarDescripcion` y la firma de `reportarIncidencia` en incidencias.ts, y una línea de zod en routes/incidencias.ts. No hay lógica de R2, R3, R4 ni de estado de vehículo.
- Contrato: 422 con code `DESCRIPCION_INVALIDA` y el mensaje del contrato. La validación se hace antes de la transacción y no se crea ninguna incidencia.
- Seguridad: no se añadieron dependencias, secretos ni llamadas a IA. El SQL del diff no cambia y sigue parametrizado.
- Tests no debilitados: `git diff 1cdf1a9 HEAD --name-only` no lista ningún *.test.ts. Solo cambian 2 ficheros de código, el contrato, el informe y tasks.md.
- No aplican importes ni horas, porque este change no los usa. No hay reloj nuevo.

EVIDENCIA:
- `git diff 1cdf1a9 HEAD --stat`: 5 ficheros (incidencias.ts, routes/incidencias.ts, contrato, impl, tasks.md), 54 inserciones y 7 borrados. Ningún test.
- `npm test`: Test Files 23 passed (23), Tests 198 passed (198). Dentro de ellos, routes/incidencias-descripcion.test.ts pasa 11 tests, domain/incidencias-descripcion.test.ts pasa 27 y los tests de US-41 siguen en verde. En apps/web no hay tests y sale con código 0 (`--passWithNoTests`).
- No ejecuté `npm run build`. El informe del implementador dice que pasó, pero no lo he verificado.

Recomendación: la decisión final queda en la puerta humana G3.
