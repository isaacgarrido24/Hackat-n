VEREDICTO: APROBADO

CRITERIOS:
- US-34 CA1 (500 pagado, patinete 10 min → 100) → "[US-34] CA1 ..." → ok
- US-34 CA2 (límite exacto, 400+200=600) → "[US-34] CA2 ..." → ok
- US-34 CA3 (tope agotado → 0) → "[US-34] CA3 ..." → ok
- US-34 CA4 (día de la devolución en Madrid, pagadoEnDia=0, importe 100) → "[US-34] CA4 ..." → ok
- US-34 CA5 (bono antes que tope, bonoAplicado PLUS) → "[US-34] CA5 ..." → ok
- US-34 cambio de día en Madrid (solo cuenta el 2.º préstamo) → "[US-34] el cambio de día se evalúa en Madrid" → ok
- US-35 CA1 (importe 600, recargo 500, total 1100) → "[US-35] CA1 ..." → ok
- US-35 CA2 (recargo fuera del tope y de pagadoEnDia: 600 pagado → importe 0, recargo 0) → "[US-35] CA2 ..." → ok
- US-35 CA3 (sin excedido → recargo 0) → "[US-35] CA3 ..." → ok

HALLAZGOS:
1. (baja) apps/api/src/domain/tarifas-tope.test.ts, CA1 de US-34 y similares: no hay test de que `calcularCargo` ignore los minutos para decidir el exceso (p. ej. 260 min sin `excedido` → recargo 0). La spec lo exige y el código lo cumple, pero ningún test lo ejercita directamente. No bloquea.
2. (baja) El informe impl dice "Sin commit", pero f0f35d2 existe. Es una discrepancia documental, sin efecto en el código.
3. Sin hallazgos de severidad alta ni media. La spec y el código coinciden: `TOPE_DIARIO_CENT=600` y `RECARGO_EXCESO_CENT=500`, orden bono→tope, `pagadoEnDia` con `hoyMadrid`, y todo en céntimos enteros. El alcance se limita a `tarifas.ts`: sin endpoint, sin dependencias nuevas, sin SQL ni llamadas a IA, y sin secretos en el diff. El reloj no se usa dentro de las funciones (las fechas se pasan como parámetro). Los errores HTTP y `code` no aplican, porque es solo dominio. P3 (viaje no cobrado) queda documentada como abierta en design.md.

EVIDENCIA:
- `git diff --name-only 1d4fd84 HEAD` → apps/api/src/domain/tarifas.ts, docs/trabajo/{g2-...ok, impl-...md}, y los ficheros de openspec/changes/us-34-35-tope-recargo. No aparece ningún fichero `*.test.ts`, así que los tests no cambiaron tras "US-34/35: tests en rojo".
- `npx vitest run src/domain/tarifas-tope.test.ts` (apps/api) → 9/9 passed.
- `npm test` (raíz) → 17 ficheros passed, 134 tests passed, 0 fallos. web no tiene tests (passWithNoTests).
- `git status` → solo docs/evidencias/registro-conversacion-pc3.md modificado, fuera del alcance del change.
