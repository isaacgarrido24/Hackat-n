VEREDICTO: APROBADO

CRITERIOS:
- CA1 (bono PLUS en bici, 90 min → 100) → tarifas.test.ts "[US-33] CA1" → ok
- CA2 (PLUS en patinete, 10 min → 100) → "CA2" → ok
- CA3 (bono caducado, inicio 1-dic → null y bici 60 min = 100) → "CA3" → ok
- CA4 (inicio 14-dic 22:30Z = 23:30 Madrid → PLUS, bici 60 min = 0) → "CA4" → ok
- CA5 (hasta incluido el 14-dic → PLUS, 15-dic → null) → "CA5" → ok
- CA6 (BASICO en patinete 10 min → 200) → "CA6" → ok
- CA7 (PLUS en patinete 7 min, 155 c → 78, .5 hacia arriba) → "CA7" → ok
- CA8 (BASICO en bici 90 min → 100) → "CA8" → ok

HALLAZGOS:
1. baja, tarifas.test.ts, CA5: la prueba usa las 12:00Z, no un instante cercano al cambio de día. Un fallo de zona horaria en el límite del día no se detectaría aquí. CA4 sí cubre el caso de 23:30 Madrid. No bloquea.
2. baja, design.md y tasks.md: hablan de "CA1–CA7", pero la spec y los tests incluyen CA8. Es una incoherencia menor de documentación y no afecta al código.
3. Sin hallazgos de severidad alta o media.
   - Seguridad: son funciones puras, sin SQL, sin secretos, sin dependencias nuevas y sin llamadas a IA.
   - Alcance: el diff de código toca solo tarifas.ts (más tests y docs del change).
   - Importes: céntimos enteros, y el 50 % se calcula con `Math.floor((base+1)/2)`, sin coma flotante.
   - Zona horaria: `bonoVigente` reutiliza `hoyMadrid` (Europe/Madrid) y compara cadenas YYYY-MM-DD con ambos extremos incluidos.
   - `calcularImporte` ya no lanza error con bono distinto de null.
   - Spec y código coinciden, así que no hay SPEC-DESVIADA.

EVIDENCIA:
- `git diff --name-only 4138aab..HEAD` solo lista tarifas.ts, docs y openspec. Ni tarifas.test.ts ni ningún otro test aparece, así que los tests no cambiaron tras el commit de tests en rojo.
- `npm test` en apps/api: Test Files 10 passed (10), Tests 85 passed (85). tarifas.test.ts: 16 passed.
- `git status`: el único cambio sin commitear es docs/evidencias/registro-conversacion-pc3.md, que no pertenece a este change.
