# [US-1] Listar las estaciones activas ordenadas por nombre

Closes #6

Historia de la épica E1 (`docs/trabajo/historias-E1.md`, sección US-1). Change `openspec/changes/us-1-listar-estaciones/`. Contrato de la ruta en `docs/trabajo/contrato-us-1-listar-estaciones.md`.

## Qué incluye
- `GET /api/estaciones` (`apps/api/src/routes/estaciones.ts`, montado en `apps/api/src/routes/index.ts`).
- Filtro `activa = 1` en SQL; orden por `nombre` con `Intl.Collator('es-ES')` (Ágora y Área entre las A).
- Respuesta 200: array de `{ id, nombre, capacidad }`. El campo `activa` no se expone.
- Sin entrada propia (sin query ni body). La cabecera `X-Usuario-Id` la valida el middleware común.

## Criterio -> test

Fichero de test: `apps/api/src/routes/estaciones.test.ts`. Criterios: `docs/trabajo/historias-E1.md`, US-1.

| Criterio | Escenario | Test | Resultado |
|---|---|---|---|
| CA1 (cubre R1 de E1) | El listado excluye la estación inactiva | `[US-1] CA1 El listado excluye la estación inactiva` | pasa (200, 8 elementos, sin ST-09) |
| CA2 (cubre R1 de E1) | Una estación desactivada desaparece del listado | `[US-1] CA2 Una estación desactivada desaparece del listado` | pasa (200, 7 elementos, sin ST-07) |
| CA3 (cubre R7 de E1) | Orden por nombre con collation es-ES | `[US-1] CA3 Orden por nombre con collation es-ES` | pasa (orden exacto de los 8 nombres) |

Verificación:
- Tests en rojo en el commit `4d09644` ("US-1: tests en rojo"): 3 failed (404 en vez de 200), según `docs/trabajo/tests-us-1-listar-estaciones.md`.
- Implementación en `8cdc938`. `npm test` (raíz): api 4 ficheros y 30 tests pasan, incluidos los 3 de US-1. Web sin tests (`--passWithNoTests`).
- `npx tsc --noEmit -p apps/api`: sin errores.
- Los tests no se modificaron entre `4d09644` y `8cdc938` (`git diff --name-only`, según la revisión).
- Revisión independiente: APROBADO, sin hallazgos altos ni medios (`docs/trabajo/revision-us-1-listar-estaciones.md`, commit `61f2a21`).

## Pendientes conocidos (hallazgos bajos, no bloquean)
- Spec `catalogo-estaciones`: la frase "No requiere cabecera X-Usuario-Id más allá de la validación general" es ambigua. Reformular para indicar que la ruta pasa por el middleware común. Pendiente de decisión de una persona (`.claude/memory/decisiones.md`, "Pendientes de corregir").
- Ningún test comprueba que `activa` no se expone ni la forma exacta `{id, nombre, capacidad}`. Añadir test vía probador; pendiente (mismo apartado).

## Fuera de alcance
- US-2 a US-9 (disponibilidad, semáforo, ficha, búsqueda de vehículos, interfaz). No incluidas.
- No hay dependencias nuevas (`package.json` y `package-lock.json` sin cambios en `4d09644..8cdc938`).

🤖 Generated with [Claude Code](https://claude.com/claude-code)
