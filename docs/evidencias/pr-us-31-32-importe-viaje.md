# [US-31] [US-32] Importe de viaje: bici y patinete (dominio)

Closes #33
Closes #34

Historias US-31 y US-32 de la épica E3 (`docs/trabajo/historias-E3.md`, secciones `[US-31]` y `[US-32]`). Change `openspec/changes/us-31-32-importe-viaje/`. Regla de E3 cubierta: R1 (importe de bici y de patinete). Contrato de API: no aplica, no hay endpoint en este change.

## Resumen
- `calcularImporte` en `apps/api/src/domain/tarifas.ts`, dominio puro con importes en céntimos enteros.
- Bici (US-31): 0 hasta 30 min; a partir de ahí, 50 céntimos por cada tramo de 15 min empezado (`50 * ceil((minutos - 30) / 15)`).
- Patinete (US-32): `50 + 15 * minutos`.
- Si llega un `bono` distinto de null, `calcularImporte` lanza un error. Ese caso queda para US-33 y no tiene test.
- Sin endpoint, sin cambios en la devolución, sin migraciones y sin dependencias nuevas.
- Fuera de alcance: US-33 a US-36 (bono, tope diario, recargo y bloqueo).

## Criterio -> test

Fichero de test: `apps/api/src/domain/tarifas.test.ts`. Criterios: `docs/trabajo/historias-E3.md`, US-31 y US-32.

| Criterio | Escenario | Test | Resultado |
|---|---|---|---|
| US-31 CA1 | Bici de 30 min: no se cobra | `[US-31] CA1` | pasa (esperado 0) |
| US-31 CA2 | Bici de 31 min: primer tramo | `[US-31] CA2` | pasa (esperado 50) |
| US-31 CA3 | Bici de 46 min: dos tramos | `[US-31] CA3` | pasa (esperado 100) |
| US-31 CA4 | Bici con `minutos` = 31 (30 min 01 s se redondea a 31) | `[US-31] CA4` | pasa (esperado 50) |
| US-31 CA5 | Bici de 45 min | `[US-31] CA5` | pasa (esperado 50) |
| US-32 CA1 | Patinete de 10 min | `[US-32] CA1` | pasa (esperado 200) |
| US-32 CA2 | Patinete de 1 min | `[US-32] CA2` | pasa (esperado 65) |
| US-32 CA3 | Patinete con `minutos` = 6 (5 min 01 s se redondea a 6) | `[US-32] CA3` | pasa (esperado 140) |

Nota: US-31 CA4 repite el caso de CA2 porque el dominio no redondea. Es coherente con la spec.

## Pruebas
- Tests en rojo en `2e4bc8b` ("US-31/US-32: tests en rojo"): el módulo `./tarifas.js` no existe y se ejecutan 0 tests. Detalle en `docs/trabajo/tests-us-31-32-importe-viaje.md`.
- Implementación en `dccab4a`. Los tests no cambiaron después de `2e4bc8b` (revisión: `git diff --name-only 2e4bc8b..HEAD -- '*.test.ts'` vacío).
- `npx vitest run src/domain/tarifas.test.ts` en `apps/api`: 8/8 tests pasan.
- `npm test` (raíz): 8 ficheros y 62/62 tests pasan. La web no tiene tests (`--passWithNoTests`).
- `npm run build`: exit 0 (tsc de api y web y vite build sin errores), ejecutado tras el G3 aceptado.
- Revisión independiente: APROBADO, sin hallazgos altos ni medios (`docs/trabajo/revision-us-31-32-importe-viaje.md`).

## Hallazgos bajos (no bloquean)
1. `apps/api/src/domain/tarifas.ts:11-13` lanza un error si `bono` no es null. La spec deja ese caso sin definir. US-33 debe sustituir ese comportamiento.
2. El dominio no valida entradas como minutos negativos, no enteros o 0. Es aceptable porque recibe minutos ya calculados por E2.

## Sin medir
- Coste de esta historia por separado: sin medir (el libro no separa por US; ver `docs/evidencias/coste.md`).
- Persona responsable: sin medir.
- Número de vueltas de corrección: 0 registradas en los ficheros del change (una revisión, APROBADO).

🤖 Generated with [Claude Code](https://claude.com/claude-code)
