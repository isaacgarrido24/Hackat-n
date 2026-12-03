VEREDICTO: APROBADO

CRITERIOS:
- US-5 CA1 → `[US-5] CA1` (vehiculos.test.ts:17) → ok
- US-5 CA2 → `[US-5] CA2` → ok
- US-5 CA3 → `[US-5] CA3` → ok
- US-5 CA4 → `[US-5] CA4` → ok
- US-5 CA5 → `[US-5] CA5` → ok
- US-5 CA6 → `[US-5] CA6` → ok
- US-6 CA1 → `[US-6] CA1` → ok
- US-6 CA2 → `[US-6] CA2` → ok
- US-6 CA3 → `[US-6] CA3` → ok
- US-6 CA4 → `[US-6] CA4` → ok
- US-6 CA5 → `[US-6] CA5` → ok
- US-6 CA6 → `[US-6] CA6` → ok
- US-7 CA1 → `[US-7] CA1` → ok
- US-7 CA2 → `[US-7] CA2` → ok
- US-7 CA3 → `[US-7] CA3` → ok
- US-7 CA4 → `[US-7] CA4` → ok
- US-9 CA1 → `[US-9] CA1` → ok
- US-9 CA2 → `[US-9] CA2` → ok
- US-9 CA3 → `[US-9] CA3` → ok
- US-9 CA4 (D11, 422 antes que 404) → `[US-9] CA4` → ok

HALLAZGOS:
1. Severidad baja. `apps/api/src/routes/vehiculos.ts:10`: `z.coerce.number()` convierte `bateriaMin=` (cadena vacía) en 0 en lugar de devolver 422. Ningún criterio lo cubre y el efecto es inocuo.
2. Severidad baja. `D12` (`reservable=false` en vehículos no DISPONIBLE) se implementa en `vehiculo-publico.ts`, pero ningún criterio de la historia lo ejercita. El código es correcto.
3. Sin hallazgos de severidad media o alta.
   - La validación de query usa zod: `tipo` es un enum, `bateriaMin` es un entero entre 0 y 100, y los errores se convierten en 422 `VALIDACION` mediante `http/errores.ts`.
   - El orden es el de D11: primero la forma (422) y después la existencia de la estación (404).
   - La búsqueda solo devuelve vehículos presentes (sin EN_USO) en estaciones activas, mediante JOIN con `activa = 1`.
   - El SQL está parametrizado; solo se interpola la lista de placeholders `?`, que sale de una constante.
   - El contrato `docs/trabajo/contrato-us-5-6-7-9-vehiculos.md` coincide con el código. No detecto `SPEC-DESVIADA`.
   - No hay dependencias nuevas, secretos ni llamadas a IA.

EVIDENCIA:
- `git diff --name-only 5bc09e4..HEAD | grep -c test` → 0. La implementación no toca ningún fichero de tests. Los cambios son 5 ficheros de `apps/api/src` más nuevos módulos de dominio, 4 ficheros de docs de contrato e impl, y los 2 `tasks.md`.
- `npm test` → 26 ficheros y 215 tests pasan, 0 fallos. Incluye `estaciones-disponibilidad.test.ts` (15 tests) y `vehiculos.test.ts` (20 tests).
- `npm run build` → el build de web termina bien y `tsc --noEmit` de api no da errores.
- `git status` está limpio.
