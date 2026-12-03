# [US-34] y [US-35] Limitar lo cobrado por el tope diario y sumar el recargo por exceso (dominio)

Closes #36
Closes #37

Historias US-34 "Limitar lo cobrado por el tope diario" (issue #36) y US-35 "Sumar el recargo por exceso de 4 h" (issue #37), épica E3 (`docs/trabajo/historias-E3.md`, secciones `[US-34]` y `[US-35]`). Change `openspec/changes/us-34-35-tope-recargo/`. Reglas de E3 cubiertas: R3 (tope diario) y R4 (recargo por exceso). Contrato de API: no aplica, no hay endpoint en este change.

## Resumen
- `calcularCargo({ tipo, minutos, bono, pagadoHoyCent, excedido })` en `apps/api/src/domain/tarifas.ts`, dominio puro con importes en céntimos enteros. Devuelve `{ importeCent, recargoCent, bonoAplicado }`.
- Orden: primero el bono (`calcularImporte` de US-33), después el tope. `importeCent = min(importe tras bono, max(0, 600 - pagadoHoyCent))`.
- `TOPE_DIARIO_CENT = 600` (6,00 €) y `RECARGO_EXCESO_CENT = 500` (5,00 €) como constantes del módulo.
- `recargoCent = 500` si el préstamo llega marcado `excedido`, y 0 en otro caso. El recargo va aparte: no entra en el tope ni en `pagadoEnDia`.
- `calcularCargo` no mira los minutos para decidir el exceso: lo decide `excedido`, que define E2 R12.
- `pagadoEnDia(prestamos, fin)`: suma `importeCent` (sin recargo) de los préstamos cuyo `fin` cae el mismo día natural en Europe/Madrid que `fin`. El día se obtiene con `hoyMadrid`, reutilizado de `bonos.ts` (no duplicado).
- Sin endpoint, sin cambios en la devolución, sin migraciones y sin dependencias nuevas. Fuera de alcance: US-36 (bloqueo), decidir `excedido` (E2 R12) y P3 (viaje no cobrado, E4 R7), que queda abierta.

## Criterio -> test

Fichero de test: `apps/api/src/domain/tarifas-tope.test.ts`. Criterios: `docs/trabajo/historias-E3.md`, US-34 CA1 a CA5 y US-35 CA1 a CA3. El escenario "cambio de día en Madrid" viene de `openspec/changes/us-34-35-tope-recargo/specs/calculo-tarifas/spec.md` (no tiene CA propio en `historias-E3.md`).

| Criterio | Escenario | Test | Resultado |
|---|---|---|---|
| US-34 CA1 | pagado 500 c, patinete sin bono de 10 min (200 c): importe 100 | `[US-34] CA1 el viaje se limita a lo que falta hasta el tope` | pasa según revisión (esperado 100) |
| US-34 CA2 | pagado 400 c, patinete de 10 min: importe 200, 400 + 200 = 600 | `[US-34] CA2 límite exacto: se llega justo a 6,00 €` | pasa según revisión (esperado 200) |
| US-34 CA3 | pagado 600 c, patinete de 10 min: importe 0 | `[US-34] CA3 con el tope agotado el viaje cuesta 0` | pasa según revisión (esperado 0) |
| US-34 CA4 | préstamo de 600 c con fin 30-nov y devolución 1-dic 00:50 Madrid de bici de 60 min: `pagadoEnDia` 0, importe 100 | `[US-34] CA4 el día es el de la devolución (Madrid)` | pasa según revisión (esperado 0 y 100) |
| US-34 CA5 | pagado 500 c, patinete con bono PLUS de 10 min (200 c, 100 c tras bono): importe 100 | `[US-34] CA5 el importe es el de después de bono y tope` | pasa según revisión (esperado 100) |
| US-34 cambio de día | préstamos con fin 30-nov 23:30 y 1-dic 00:30 Madrid, devolución 1-dic 00:50: solo cuenta el segundo | `[US-34] el cambio de día se evalúa en Madrid` | pasa según revisión |
| US-35 CA1 | pagado 0, bici sin bono de 260 min marcada `excedido`: importe 600 (800 c limitados), recargo 500, total 1100 | `[US-35] CA1 recargo tras el tope` | pasa según revisión (esperado 600 y 500) |
| US-35 CA2 | pagado 600 c, bici de 60 min: importe 0 y recargo 0 (el recargo no cuenta para el tope) | `[US-35] CA2 el recargo no cuenta para el tope` | pasa según revisión (esperado 0 y 0) |
| US-35 CA3 | bici sin bono de 239 min no marcada `excedido`: recargo 0 | `[US-35] CA3 sin exceso no hay recargo` | pasa según revisión (esperado 0) |

Notas sobre la tabla:
- Los tests comprueban `importeCent` y `recargoCent`. `bonoAplicado` lo devuelve `calcularCargo` pero no tiene aserción propia en la tabla anterior: sin medir.
- La regla "`calcularCargo` ignora los minutos para decidir el exceso" no tiene test (ver limitación conocida más abajo).

## Limitación conocida (decidida por una persona, sin test)
- Ningún test comprueba que `calcularCargo` ignore los minutos para decidir el exceso (por ejemplo, 260 min sin `excedido` debe dar recargo 0). La spec (E2 R12) lo exige y el código solo usa `excedido`. Una persona decidió no añadir este test. Hallazgo bajo 1 del revisor (`docs/trabajo/revision-us-34-35-tope-recargo.md`).

## Abierta: P3 (viaje no cobrado, E4 R7)
- Sigue sin decidir si un viaje no cobrado cuenta para el tope diario. Queda registrada como abierta en `openspec/changes/us-34-35-tope-recargo/design.md` y en `historias-E3.md` (P3).
- Tampoco está decidido si un viaje con importe 0 por tope sigue contando como "pagado". `pagadoEnDia` suma lo que reciba y quien lo llama decide qué préstamos pasa. Un viaje con importe 0 suma 0, así que no altera el cómputo.
- Afecta a US-34. No bloquea la aprobación de este change.

## Pruebas
- Tests en rojo en `1d4fd84` ("US-34/35: tests en rojo"). `apps/api/src/domain/tarifas-tope.test.ts`: 9 fallan, 0 pasan (`docs/trabajo/tests-us-34-35-tope-recargo.md`). Motivo: `calcularCargo` y `pagadoEnDia` no existen todavía en `tarifas.ts`.
- Implementación en `f0f35d2` ("US-34/35: calcularCargo y pagadoEnDia"). `git diff --name-only 1d4fd84 HEAD` no muestra ningún `*.test.ts`: los tests no cambiaron tras el commit en rojo.
- `npx vitest run src/domain/tarifas-tope.test.ts` en apps/api: 9/9 pasan (revisión e implementación).
- `npx vitest run src/domain` en apps/api: 8 ficheros, 69 tests en verde, incluidos US-31/32/33 (`docs/trabajo/impl-us-34-35-tope-recargo.md`).
- `npm test` en la raíz: 17 ficheros, 134 tests pasan, 0 fallos (según la revisión). La web no tiene tests (`passWithNoTests`).
- Build: sin medir.
- Revisión independiente: APROBADO, sin hallazgos altos ni medios (`docs/trabajo/revision-us-34-35-tope-recargo.md`).
- G2: APROBADO el 2026-12-03 (`docs/trabajo/g2-us-34-35-tope-recargo.ok`).
- G3: sin registro en ficheros.

## Hallazgos bajos (no bloquean)
1. Sin test de que `calcularCargo` ignore los minutos para decidir el exceso. Limitación conocida, decidida por una persona (ver arriba).
2. Discrepancia documental: el revisor anota que el informe de implementación decía "Sin commit" cuando `f0f35d2` existe. El fichero `docs/trabajo/impl-us-34-35-tope-recargo.md` actual ya cita `f0f35d2`. Sin efecto en el código.

## Sin medir
- Coste de cada historia por separado: sin medir. El libro no separa por historia, change ni persona (ver `docs/evidencias/coste.md`).
- Persona responsable: sin medir.
- Número de vueltas de corrección: 1 revisión registrada, 0 correcciones registradas en ficheros.
- Modelo que consumió cada sesión: sin medir.
- Modelos por rol según el frontmatter de `.claude/agents`: probador sonnet, implementador sonnet, revisor-independiente sonnet y escribano haiku. El orquestador es sonnet según el encargo; no hay frontmatter de orquestador en `.claude/agents`.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
