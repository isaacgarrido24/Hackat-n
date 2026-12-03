# [US-33] Aplicar el bono vigente al inicio del préstamo (dominio)

Closes #35

Historia US-33 de la épica E3 (`docs/trabajo/historias-E3.md`, sección `[US-33]`). Change `openspec/changes/us-33-aplicar-bono/`. Regla de E3 cubierta: R2 (bono vigente al inicio del préstamo y su efecto en la tarifa). Contrato de API: no aplica, no hay endpoint en este change.

## Resumen
- `calcularImporte({ tipo, minutos, bono })` en `apps/api/src/domain/tarifas.ts`, dominio puro con importes en céntimos enteros.
- BICI con BASICO o PLUS: 0 hasta 60 min incluidos; a partir de ahí, 50 céntimos por cada bloque de 15 min empezado (`50 * ceil((minutos - 60) / 15)`).
- PATINETE con BASICO: igual que sin bono (`50 + 15 * minutos`).
- PATINETE con PLUS: 50 % del importe estándar, con `.5` hacia arriba mediante `Math.floor((base + 1) / 2)` (enteros, sin coma flotante).
- `calcularImporte` ya no lanza error con `bono` distinto de null. Sustituye el comportamiento provisional de US-31/32.
- `bonoVigente(bonos, inicio)`: el día se toma con `hoyMadrid(inicio)`, reutilizado de `bonos.ts` (no duplicado). Vigente si `desde <= día <= hasta` (YYYY-MM-DD, ambos incluidos). Mapeo `BONO_BASICO → 'BASICO'`, `BONO_PLUS → 'PLUS'`; devuelve `null` si no hay bono vigente.
- Sin endpoint, sin cambios en la devolución, sin migraciones y sin dependencias nuevas. Fuera de alcance: US-34 a US-36 (tope diario, recargo, bloqueo), redondeo de segundos y devolución.

## Criterio -> test

Fichero de test: `apps/api/src/domain/tarifas.test.ts`. Criterios: `docs/trabajo/historias-E3.md`, US-33 CA1 a CA7. CA8 viene de `openspec/changes/us-33-aplicar-bono/specs/calculo-tarifas/spec.md` (escenario derivado de la tabla de bonos de E3; no tiene escenario en `historias-E3.md`).

| Criterio | Escenario | Test | Resultado |
|---|---|---|---|
| US-33 CA1 | Bono PLUS en bici de 90 min: 60 gratis, 30 extra = 2 bloques | `[US-33] CA1` | pasa según revisión (esperado 100) |
| US-33 CA2 | Bono PLUS en patinete de 10 min: 50 % de 200 | `[US-33] CA2` | pasa según revisión (esperado 100) |
| US-33 CA3 | Bono caducado (BASICO del 1 al 30-nov; inicio 1-dic 09:10): `bonoVigente` = null y bici de 60 min = 100 | `[US-33] CA3` | pasa según revisión (esperado null y 100) |
| US-33 CA4 | Inicio 14-dic 22:30 UTC (23:30 Madrid) con PLUS vigente: `PLUS` y bici de 60 min = 0 | `[US-33] CA4` | pasa según revisión (esperado PLUS y 0) |
| US-33 CA5 | `desde` y `hasta` incluidos: 14-dic `PLUS`, 15-dic `null` | `[US-33] CA5` | pasa según revisión (esperado PLUS y null) |
| US-33 CA6 | BASICO en patinete de 10 min no cambia la tarifa | `[US-33] CA6` | pasa según revisión (esperado 200) |
| US-33 CA7 | PLUS en patinete de 7 min (155 c = 78 c, `.5` hacia arriba) | `[US-33] CA7` | pasa según revisión (esperado 78) |
| US-33 CA8 | BASICO en bici de 90 min: 60 gratis, 30 extra = 2 bloques (derivado, ver nota) | `[US-33] CA8` | pasa según revisión (esperado 100) |

Notas sobre la tabla:
- CA8 no está en `historias-E3.md`; `docs/evidencias/trazabilidad-auto.md` cuenta solo CA1 a CA7 de US-33.
- CA1, CA2 y CA6 de `historias-E3.md` nombran `bonoAplicado`. Los tests comprueban el importe, no `bonoAplicado`, porque `calcularImporte` no devuelve ese dato. Queda para el contrato de inicio de préstamo, fuera de este change.

## Pruebas
- Tests en rojo en `4138aab` ("US-33: tests en rojo"). Ese commit solo toca `apps/api/src/domain/tarifas.test.ts` (43 inserciones, 1 borrado según `git log`). Número de fallos en rojo: sin medir.
- Implementación en `a8dbabd`. `git log` muestra que ningún commit posterior a `4138aab` toca `tarifas.test.ts`.
- `npm test` en `apps/api`: 85/85 pasan; `tarifas.test.ts` 16/16 (US-31: 5, US-32: 3, US-33: 8). Dato tomado de `docs/trabajo/revision-us-33-aplicar-bono.md` y `docs/trabajo/impl-us-33-aplicar-bono.md`; no se ha vuelto a ejecutar al redactar esta evidencia.
- Build: sin medir.
- Revisión independiente: APROBADO, sin hallazgos altos ni medios (`docs/trabajo/revision-us-33-aplicar-bono.md`).
- G2: APROBADO el 2026-12-03 (`docs/trabajo/g2-us-33-aplicar-bono.ok`).

## Hallazgos bajos (no bloquean)
1. `tarifas.test.ts`, CA5: las comprobaciones usan las 12:00 UTC y no un instante cercano al cambio de día. El límite de medianoche lo cubre CA4 (23:30 Madrid).
2. `design.md` y `tasks.md` hablan de "CA1–CA7", mientras que la spec y los tests incluyen CA8. Incoherencia de documentación; no afecta al código.
3. CA8 es derivado y no figura en `historias-E3.md`, así que `trazabilidad-auto.md` no lo cuenta.

## Sin medir
- Coste de esta historia por separado: sin medir (el libro de coste no separa por US; ver `docs/evidencias/coste.md`).
- Persona responsable: sin medir.
- Número de vueltas de corrección: 0 registradas en los ficheros del change (una revisión, APROBADO).
- Número de fallos en rojo de `4138aab`: sin medir.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
