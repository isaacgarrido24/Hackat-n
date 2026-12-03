VEREDICTO: RECHAZADO

CRITERIOS:
- CA1 Contratar un bono empezando hoy → "[US-37] CA1 contratar un bono empezando hoy" y "CA1 el bono contratado queda guardado en la tabla bonos" → ok (comprueban 201, el cuerpo y la fila persistida con `BONO_PLUS`)
- CA1, escenarios de forma (spec) → "CA1 cuerpo con forma inválida" (tipo ORO) y "CA1 desde con fecha inexistente" (2026-02-30) → ok. No hay ningún test para mes o día fuera de rango; ver hallazgo 1.
- CA2 `desde` anterior a hoy → "CA2 desde anterior a hoy -> 422 FECHA_NO_PERMITIDA" (además comprueba que no se crea fila) y "CA2 fecha antes que solapamiento" → ok
- CA3 Bono solapado con uno vigente → "CA3 bono solapado con uno vigente -> 409 BONO_YA_ACTIVO" (además comprueba que u2 sigue con 1 fila) → ok
- CA4 Bono que empieza justo después del anterior → "CA4 bono que empieza justo después de acabar el anterior" (201, hasta 2027-01-13) → ok
- CA5 Solo el titular contrata su bono → "CA5 solo el titular…", "CA5 forma inválida antes que titular", "CA5 titular antes que fecha" y "CA5 sin cabecera X-Usuario-Id…" → ok

HALLAZGOS:
1. [alta] SPEC-DESVIADA. Está en apps/api/src/routes/bonos.ts:11. Si `desde` cumple la regex pero no es una fecha calendario (mes 00 o 13, día 32), la API responde 500 `ERROR_INTERNO` en lugar de 422 `VALIDACION`. La causa es que `new Date(...)` da Invalid Date, `.toISOString()` lanza `RangeError: Invalid time value` dentro del `refine`, zod no captura esa excepción y el manejador la convierte en 500. La spec dice: "un `desde` que no sea una fecha `YYYY-MM-DD` real SHALL dar 422 con `code` `VALIDACION`". El caso 2026-02-30 sí funciona porque la fecha se desborda a 2 de marzo sin lanzar error, y es el único que cubren los tests, así que el fallo no se ve. Lo he reproducido con 2026-13-01, 2026-12-32 y 2026-00-10: los tres dan 500.
2. [baja] Hay incoherencia entre las tareas y lo entregado. openspec/changes/us-37-contratar-bono/tasks.md:5-6 marca como hechas las tareas 1.1 y 1.2, que piden "verificar con tests unitarios" el cálculo de `hasta`, los extremos de solapamiento y el orden P5. No hay tests unitarios de `domain/bonos.ts`. El comportamiento sí queda cubierto por los tests HTTP.
3. [baja] Proceso. La spec, el design y el marcador G2 (`docs/trabajo/g2-us-37-contratar-bono.ok`, fechado el 2026-12-03) entraron en el mismo commit que la implementación (7eef775), después del commit de tests en rojo. Desde git no se puede comprobar que G2 se aprobara antes de implementar.
4. [baja] La historia de E3 no está en `docs/trabajo/historias-E3.md`. Los criterios los he tomado del issue #39. Coinciden literalmente con los CA1–CA5 de la spec.
5. [info, sin severidad] `:id` de otro usuario combinado con un `X-Usuario-Id` inexistente da 422 `VALIDACION`, porque ese caso lo resuelve el middleware de base común, que ya existía, antes que la regla del titular. Es coherente con la base y no es un cambio de este change.

Lo que está bien:
- Seguridad SQL. Todas las sentencias usan parámetros `?`. El único literal, `LIKE 'BN-%'`, es constante. Probé un `:id` con `' OR 1=1--` y devolvió 409 `NO_ES_TITULAR` sin efectos.
- Validación de entrada (salvo el hallazgo 1). Con cuerpo `[]`, `{}`, `null`, JSON malformado o `tipo` ausente devuelve 422 `VALIDACION`. Los campos extra (`usuarioId: 'u2'`) se ignoran y se usa el `:id` de la ruta.
- Reglas del dominio. El orden forma → titular → fecha → solapamiento se cumple usando `runRules`. Los extremos del solapamiento cuentan como incluidos: tras crear del 1 al 30 de diciembre, contratar desde el 30 da 409 y desde el 31 da 201. Los ids van seguidos (BN-003, BN-004). Comprobación y alta van dentro de una única transacción.
- Reloj y zona horaria. El reloj es inyectable y "hoy" se calcula en Europe/Madrid: con el reloj en 2026-11-30T23:30Z (1 de diciembre a las 00:30 en Madrid), `desde` 2026-11-30 da 422 y 2026-12-01 da 201.
- HTTP y `code` coinciden con E3 R6–R8 y con `statusFor`: 201, 422 `FECHA_NO_PERMITIDA`, 409 `BONO_YA_ACTIVO` y 409 `NO_ES_TITULAR`.
- Alcance. Solo se tocan `domain/bonos.ts`, `routes/bonos.ts`, una línea de montaje en `routes/index.ts` y la documentación de openspec. No hay dependencias nuevas (zod ya estaba), ni secretos, ni llamadas a IA. El change no maneja importes, así que el punto de céntimos no aplica.

EVIDENCIA:
- `git diff --name-only ac1b193 HEAD` → no aparece ningún `*.test.ts` ni `apps/api/src/test/*`. Los tests no se modificaron después del commit de tests en rojo (ac1b193 solo añadió `bonos.test.ts` y `docs/trabajo/tests-us-37-contratar-bono.md`).
- `npm test` → API: 4 ficheros, 39 tests pasados (bonos.test.ts 12/12). Web: no hay tests. Código de salida 0.
- `npm run build` → `tsc --noEmit` de la API y `tsc --noEmit && vite build` de la web, código de salida 0.
- Prueba temporal con vitest y supertest, borrada después:
  - `desde` 2026-13-01 → 500 `{"code":"ERROR_INTERNO"}` con `RangeError: Invalid time value`. Lo mismo con 2026-12-32 y 2026-00-10.
  - `desde` 2026-02-30 → 422 `VALIDACION`.
  - Con el bono 2026-12-01..2026-12-30 de u1: contratar desde el 30-dic da 409 `BONO_YA_ACTIVO` y desde el 31-dic da 201, con hasta 2027-01-29 e id BN-004.
  - Con el reloj en 2026-11-30T23:30Z: `desde` 2026-11-30 da 422 `FECHA_NO_PERMITIDA` y 2026-12-01 da 201.
  - Ruta con `u1' OR 1=1--` → 409 `NO_ES_TITULAR`.
  - `gh issue view 39` → CA1–CA5 idénticos a los de la spec.
