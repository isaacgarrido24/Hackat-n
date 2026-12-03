# [E1] US-2 a US-4 y US-5, US-6, US-7, US-9: disponibilidad, semáforo, ficha y búsqueda de vehículos (API)

Closes #7
Closes #8
Closes #9
Closes #10
Closes #11
Closes #12
Closes #14

Historias de la épica E1 (`docs/trabajo/historias-E1.md`). Dos changes de OpenSpec: `openspec/changes/us-2-3-4-estaciones/` (US-2, US-3, US-4) y `openspec/changes/us-5-6-7-9-vehiculos/` (US-5, US-6, US-7, US-9). Contratos: `docs/trabajo/contrato-us-2-3-4-estaciones.md` y `docs/trabajo/contrato-us-5-6-7-9-vehiculos.md`. Reglas de E1 cubiertas: R1 a R7 en lo que toca a la API.

US-8 (issue #13, pantalla web) no forma parte de este PR y no se cierra.

## Resumen
- `GET /api/estaciones` (`apps/api/src/routes/estaciones.ts`): añade `bicisDisponibles`, `patinetesDisponibles`, `docksLibres` y `semaforo` (NORMAL, VACIA o LLENA). Sigue listando solo estaciones activas, ordenadas por nombre con collation es-ES.
- `GET /api/estaciones/:id` (nuevo): misma ficha más `vehiculos` (DISPONIBLE, RESERVADO y AVERIADO, ordenados por id). 404 `NO_ENCONTRADO` si la estación no existe o está inactiva.
- Dominio en `apps/api/src` (según `docs/trabajo/impl-us-2-3-4-estaciones.md`): `disponibilidad.ts` (R2, R3 y R4 como funciones puras), `vehiculo-estados.ts` (`ESTADOS_PRESENTES`) y `vehiculo-publico.ts` (forma pública compartida con `reservable` y `bateriaBaja`).
- `GET /api/vehiculos` (`apps/api/src/routes/vehiculos.ts`, montado en `routes/index.ts`): filtros `tipo`, `estacionId`, `soloDisponibles` y `bateriaMin` (0-100), combinables con Y. Solo vehículos presentes (sin EN_USO) en estaciones activas, ordenados por id.
- Reglas aplicadas: semáforo LLENA antes que VACIA (R4); `docksLibres` cuenta AVERIADO y RESERVADO y no cuenta EN_USO (R2, R3); `reservable` false para patinetes con batería < 20 % y para cualquier vehículo que no esté DISPONIBLE (R6, D12); 422 `VALIDACION` antes que 404 `NO_ENCONTRADO` (D11).
- Consultas SQL parametrizadas; la lista de placeholders sale de una constante.
- Sin migraciones, sin dependencias nuevas ni llamadas a IA. `GET /api/estaciones` solo añade campos a la respuesta de US-1 (`id`, `nombre` y `capacidad` se mantienen).

## Criterio -> test

Ficheros de test: `apps/api/src/routes/estaciones-disponibilidad.test.ts` (US-2, US-3, US-4) y `apps/api/src/routes/vehiculos.test.ts` (US-5, US-6, US-7, US-9). Criterios: `docs/trabajo/historias-E1.md`. Los tests no se modificaron después de `5bc09e4` (revisión: `git diff --name-only 5bc09e4..HEAD | grep -c test` da 0).

| Criterio | Escenario | Test | Resultado |
|---|---|---|---|
| US-2 CA1 | Cifras de ST-01 en el listado | `[US-2] CA1` (estaciones-disponibilidad.test.ts) | pasa |
| US-2 CA2 | Bici averiada no disponible pero ocupa dock (ST-08) | `[US-2] CA2` | pasa |
| US-2 CA3 | Vehículo RESERVADO ocupa dock y no es disponible (ST-01) | `[US-2] CA3` | pasa |
| US-2 CA4 | Vehículo EN_USO no ocupa dock (ST-01) | `[US-2] CA4` | pasa |
| US-2 CA5 | Otras estaciones de la semilla (ST-02, ST-07) | `[US-2] CA5` | pasa |
| US-3 CA1 | Semáforo NORMAL en la semilla (ST-01) | `[US-3] CA1` | pasa |
| US-3 CA2 | VACIA sin ningún vehículo DISPONIBLE (ST-07) | `[US-3] CA2` | pasa |
| US-3 CA3 | LLENA con docksLibres = 0 (ST-04) | `[US-3] CA3` | pasa |
| US-3 CA4 | Límite: un dock libre es NORMAL (ST-04) | `[US-3] CA4` | pasa |
| US-3 CA5 | Doble condición: gana LLENA (ST-04) | `[US-3] CA5` | pasa |
| US-4 CA1 | Ficha de ST-08 con avería | `[US-4] CA1` | pasa |
| US-4 CA2 | La ficha incluye todos los vehículos presentes | `[US-4] CA2` | pasa |
| US-4 CA3 | Vehículos ordenados por id (ST-07) | `[US-4] CA3` | pasa |
| US-4 CA4 | Estación inactiva (ST-09) da 404 `NO_ENCONTRADO` | `[US-4] CA4` | pasa |
| US-4 CA5 | Estación inexistente (ST-99) da 404 `NO_ENCONTRADO` | `[US-4] CA5` | pasa |
| US-5 CA1 | Sin filtros: flota presente ordenada por id | `[US-5] CA1` (vehiculos.test.ts) | pasa |
| US-5 CA2 | Filtro por tipo | `[US-5] CA2` | pasa |
| US-5 CA3 | Filtro por estación | `[US-5] CA3` | pasa |
| US-5 CA4 | soloDisponibles excluye la bici averiada | `[US-5] CA4` | pasa |
| US-5 CA5 | Combinación con Y | `[US-5] CA5` | pasa |
| US-5 CA6 | Vehículos de estación inactiva no se muestran | `[US-5] CA6` | pasa |
| US-6 CA1 | Filtro de batería (patinetes con bateriaMin=20) | `[US-6] CA1` | pasa |
| US-6 CA2 | Límite: 20 % entra, 19 % no | `[US-6] CA2` | pasa |
| US-6 CA3 | Bicis con bateriaMin: lista vacía | `[US-6] CA3` | pasa |
| US-6 CA4 | bateriaMin sin tipo solo devuelve patinetes | `[US-6] CA4` | pasa |
| US-6 CA5 | bateriaMin combinado con estacionId (Y) | `[US-6] CA5` | pasa |
| US-6 CA6 | bateriaMin fuera de rango: 422 `VALIDACION` | `[US-6] CA6` | pasa |
| US-7 CA1 | P-018 con 19 % es batería baja | `[US-7] CA1` | pasa |
| US-7 CA2 | Límite: P-017 con 20 % es reservable | `[US-7] CA2` | pasa |
| US-7 CA3 | Batería muy baja también se muestra (P-019, P-020) | `[US-7] CA3` | pasa |
| US-7 CA4 | Bici DISPONIBLE reservable y sin bateriaBaja | `[US-7] CA4` | pasa |
| US-9 CA1 | Los vehículos EN_USO no aparecen | `[US-9] CA1` | pasa |
| US-9 CA2 | EN_USO no aparecen con soloDisponibles=false | `[US-9] CA2` | pasa |
| US-9 CA3 | Filtrar por estación inactiva: 404 `NO_ENCONTRADO` | `[US-9] CA3` | pasa |
| US-9 CA4 | Estación inactiva y bateriaMin=101: 422 antes que 404 (D11) | `[US-9] CA4` | pasa |

## Pruebas
- Tests en rojo en `5bc09e4` ("US-2 a US-9: tests en rojo"): `estaciones-disponibilidad.test.ts` con 13 fallos de 15 y 2 pasan por casualidad (US-4 CA4 y CA5, el 404 genérico ya trae `NO_ENCONTRADO`); `vehiculos.test.ts` con 19 fallos de 20 y 1 pasa por casualidad (US-9 CA3). Detalle en `docs/trabajo/tests-us-2-3-4-estaciones.md` y `docs/trabajo/tests-us-5-6-7-9-vehiculos.md`.
- Implementación en `efca11a` ("disponibilidad, semáforo, ficha y búsqueda de vehículos"). Sin desviaciones de la spec según `docs/trabajo/impl-*.md`.
- `npm test` (raíz): 26 ficheros y 215 tests en verde, incluidos los 15 de estaciones-disponibilidad y los 20 de vehiculos (según la revisión y el resumen de implementación). `npm run build` OK (`tsc --noEmit` de la API y vite build de la web).
- Revisión independiente: APROBADO en los dos changes, sin hallazgos altos ni medios (`docs/trabajo/revision-us-2-3-4-estaciones.md` y `docs/trabajo/revision-us-5-6-7-9-vehiculos.md`), en `7cd9c20`.

## Hallazgos bajos del revisor (no bloquean)
1. `apps/api/src/routes/estaciones.ts`: el listado consulta los vehículos por estación (N+1). Aceptable con 8 estaciones; no afecta a la corrección.
2. `apps/api/src/routes/vehiculos.ts:10`: `z.coerce.number()` convierte `bateriaMin=` (cadena vacía) en 0 en lugar de devolver 422. Ningún criterio lo cubre; efecto inocuo.
3. D12 (`reservable=false` en vehículos que no están DISPONIBLE) está implementado en `vehiculo-publico.ts`, pero ningún criterio de las historias lo ejercita. El código es correcto.

## Pendientes y datos sin medir
- Coste por historia: sin medir. El libro no separa por historia ni por change (ver `docs/evidencias/coste.md`, sección E1 API).
- Persona responsable de cada rol y persona que aceptó G3: sin medir. Vueltas: 1 revisión independiente por change y 0 correcciones registradas en ficheros.
- Modelo del revisor: sin medir (el informe no lo declara).
- US-8 (issue #13) queda fuera de este PR. Los commits se titulan «US-2 a US-9», pero no hay change, revisión ni tests de US-8 en estos ficheros.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
