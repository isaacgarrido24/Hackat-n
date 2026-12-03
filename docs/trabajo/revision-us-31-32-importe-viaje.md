VEREDICTO: APROBADO

CRITERIOS:
- US-31 CA1 (bici 30 min = 0) → tarifas.test.ts "[US-31] CA1" → ok
- US-31 CA2 (31 min = 50) → "[US-31] CA2" → ok
- US-31 CA3 (46 min = 100) → "[US-31] CA3" → ok
- US-31 CA4 (30m01s llega como 31 = 50) → "[US-31] CA4" → ok. Duplica CA2 porque el dominio no redondea. Es coherente con la spec.
- US-31 CA5 (45 min = 50) → "[US-31] CA5" → ok
- US-32 CA1 (patinete 10 min = 200) → "[US-32] CA1" → ok
- US-32 CA2 (1 min = 65) → "[US-32] CA2" → ok
- US-32 CA3 (llega como 6 = 140) → "[US-32] CA3" → ok

HALLAZGOS:
1. Severidad baja. apps/api/src/domain/tarifas.ts:11-13 lanza un Error si bono != null. La spec y el design dicen que ese caso queda sin definir y sin probar hasta US-33. Es una decisión razonable y no contradice la spec, pero conviene que US-33 lo sustituya.
2. Severidad baja. La spec no cubre entradas inválidas, como minutos negativos, no enteros o 0. El dominio no las valida. Es aceptable porque el dominio recibe minutos ya calculados por E2.
3. Spec y código coinciden (bici: `50*ceil((min-30)/15)`; patinete: `50+15*min`), sin SPEC-DESVIADA. Los importes son enteros en céntimos. No hay reloj ni zona horaria que aplique. No hay endpoint ni códigos HTTP. No hay SQL, secretos, dependencias nuevas ni llamadas a IA. El alcance se limita a dominio, tests y documentos del change.

EVIDENCIA:
- `git diff --name-only 2e4bc8b..HEAD -- '*.test.ts'` → vacío. El fichero de tests no se modificó después del commit de tests en rojo. Solo cambió tarifas.ts, que es el código nuevo, además de documentos de openspec y docs/trabajo.
- `git diff --stat 2e4bc8b~1..HEAD` → 10 ficheros, todos del change: tarifas.ts, tarifas.test.ts, openspec/changes/us-31-32-importe-viaje/*, docs/trabajo/*. package.json no cambió.
- `npx vitest run src/domain/tarifas.test.ts` (en apps/api) → 8/8 tests pasan.
- `npm test` (raíz) → Test Files 8 passed (8), Tests 62 passed (62). Web no tiene tests y usa --passWithNoTests.
- Limitación: no ejecuté `npm run build` ni typecheck. Esta revisión no lo pedía, porque no es base-comun.

La decisión final es de la puerta humana G3.
