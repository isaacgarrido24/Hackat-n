VEREDICTO: APROBADO

(Revisión 2. La revisión 1, RECHAZADO, está en el commit a0cb3b5 de este mismo fichero.)

CRITERIOS:
- CA1 Contratar un bono empezando hoy → "[US-37] CA1 contratar un bono empezando hoy" y "CA1 el bono contratado queda guardado en la tabla bonos" → ok
- CA1, forma del cuerpo y fecha real (spec, requisito "Orden de validación y cuerpo inválido") → "CA1 cuerpo con forma inválida" (ORO), "CA1 desde con fecha inexistente" (2026-02-30) y los nuevos "CA1 desde con mes/día fuera de rango" con 2026-13-01, 2026-12-32 y 2026-00-10 (422 `VALIDACION`, sin crear fila) → ok
- CA2 `desde` anterior a hoy → "CA2 desde anterior a hoy -> 422 FECHA_NO_PERMITIDA" y "CA2 fecha antes que solapamiento" → ok
- CA3 Bono solapado con uno vigente → "CA3 bono solapado con uno vigente -> 409 BONO_YA_ACTIVO" → ok
- CA4 Bono que empieza justo después del anterior → "CA4 bono que empieza justo después de acabar el anterior" (201, hasta 2027-01-13) → ok
- CA5 Solo el titular contrata su bono → "CA5 solo el titular…", "CA5 forma inválida antes que titular", "CA5 titular antes que fecha" y "CA5 sin cabecera X-Usuario-Id…" → ok

HALLAZGOS:
1. [resuelto] El hallazgo 1 de la revisión 1 (500 en lugar de 422 con fechas fuera de rango) está resuelto. En apps/api/src/routes/bonos.ts:11-14, el `refine` comprueba ahora `!Number.isNaN(d.getTime())` antes de llamar a `toISOString()`. Esa fue la única línea de código que cambió en a0cb3b5. Los 3 tests nuevos fallan con el código de f8d7072 y pasan con el de HEAD.
2. [baja] Hay un caso límite nuevo y menor en apps/api/src/domain/bonos.ts:15-18 (`calcularHasta`). Con `desde` = 9999-12-31, que pasa la validación de forma, el valor de `hasta` sale como `+010000-01` (por el formato de año extendido de `toISOString`). Se guardaría y se devolvería un `hasta` malformado, aunque no da 500. La spec no limita el año, así que no lo considero desviación. Se lo señalo a la persona por si quiere acotarlo.
3. [baja, proceso, sigue vigente] openspec/changes/us-37-contratar-bono/tasks.md:5-6 sigue marcando como hechas las tareas 1.1 y 1.2, que piden tests unitarios. No hay tests unitarios de `domain/bonos.ts`. El comportamiento sí queda cubierto por los tests HTTP.
4. [baja, proceso, sigue vigente] La spec, el design y el marcador G2 entraron en el mismo commit que la implementación (7eef775). Desde git no se puede comprobar que G2 fuera anterior.
5. [baja, proceso, sigue vigente] `docs/trabajo/historias-E3.md` no existe, ni en la rama ni en main (solo están E1 y E2). Los criterios siguen saliendo del issue #39.

Sin regresiones ni problemas de seguridad nuevos. El cambio de a0cb3b5 no toca SQL, dependencias ni secretos, no añade llamadas a IA y no amplía el alcance.

EVIDENCIA:
- `git diff --name-only f8d7072..HEAD` devuelve solo `apps/api/src/routes/bonos.ts` y `docs/trabajo/revision-us-37-contratar-bono.md`. No se tocó ningún test después del último commit de tests en rojo.
- `git diff --stat ac1b193 f8d7072 -- apps/api/src/routes/bonos.test.ts` da 11 inserciones y ninguna línea borrada: es un único `it.each` añadido y ningún test existente cambió. Entre ac1b193 y HEAD, `bonos.test.ts` es el único fichero de test con cambios.
- `git diff f8d7072 a0cb3b5 -- apps` toca solo el `refine` de `desde` en routes/bonos.ts.
- Prueba de rojo: restauró temporalmente routes/bonos.ts a su versión de f8d7072 y ejecutó `npx vitest run src/routes/bonos.test.ts`. Resultado: 3 fallos (los 3 casos fuera de rango) y 12 pasados. Después restauró el fichero con `git checkout`.
- `npm test` en HEAD: API con 4 ficheros y 42 tests pasados (bonos.test.ts 15/15). Web sin tests (`--passWithNoTests`). Código de salida 0.
- `npm run build` termina con código de salida 0 (`tsc` y `vite build` correctos).
- `node -e` con la lógica del `refine`: 2026-02-29 da false (año no bisiesto, 422), 2028-02-29 da true, 2026-13-01 da false sin lanzar error, y 9999-12-31 da true con `hasta` `+010000-01` (hallazgo 2).
