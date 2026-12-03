VEREDICTO: APROBADO

CRITERIOS:
- US-2 CA1 → `[US-2] CA1` (estaciones-disponibilidad.test.ts:23) → ok
- US-2 CA2 → `[US-2] CA2` → ok
- US-2 CA3 → `[US-2] CA3` → ok
- US-2 CA4 → `[US-2] CA4` → ok
- US-2 CA5 → `[US-2] CA5` → ok
- US-3 CA1 → `[US-3] CA1` → ok
- US-3 CA2 → `[US-3] CA2` → ok
- US-3 CA3 → `[US-3] CA3` → ok
- US-3 CA4 → `[US-3] CA4` → ok
- US-3 CA5 → `[US-3] CA5` → ok
- US-4 CA1 → `[US-4] CA1` → ok
- US-4 CA2 → `[US-4] CA2` → ok
- US-4 CA3 → `[US-4] CA3` → ok
- US-4 CA4 → `[US-4] CA4` → ok
- US-4 CA5 → `[US-4] CA5` → ok

HALLAZGOS:
1. Severidad baja. `apps/api/src/routes/estaciones.ts`: el listado hace una consulta de vehículos por estación (N+1). Es aceptable con 8 estaciones y no afecta a la corrección.
2. Sin hallazgos de severidad media o alta.
   - Los 404 son 404 `NO_ENCONTRADO`, tanto para ST-09 como para ST-99. Cumplen D1.
   - El semáforo da prioridad a LLENA sobre VACIA, como pide la épica (R4).
   - `docksLibres` cuenta los vehículos presentes. EN_USO no ocupa dock.
   - Las ordenaciones son correctas: collation es-ES en el listado y orden por id en los vehículos de la ficha (D2, D5).
   - El SQL está parametrizado (`?` con placeholders de `ESTADOS_PRESENTES`).
   - No hay dependencias nuevas, secretos en el diff ni llamadas a IA.
   - El alcance coincide con lo pedido.

EVIDENCIA:
- `git diff --name-only 5bc09e4..HEAD | grep -c test` → 0. La implementación no toca ningún fichero de tests. Los cambios son 5 ficheros de `apps/api/src` más nuevos módulos de dominio, 4 ficheros de docs de contrato e impl, y los 2 `tasks.md`.
- `npm test` → 26 ficheros y 215 tests pasan, 0 fallos. Incluye `estaciones-disponibilidad.test.ts` (15 tests) y `vehiculos.test.ts` (20 tests).
- `npm run build` → el build de web termina bien y `tsc --noEmit` de api no da errores.
- `git status` está limpio.
