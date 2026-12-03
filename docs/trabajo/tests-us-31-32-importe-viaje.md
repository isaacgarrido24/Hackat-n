# Tests US-31/US-32 (importe de viaje)

Fichero: `apps/api/src/domain/tarifas.test.ts` (interfaz `calcularImporte` de design.md).

| Criterio | Test | Esperado |
|---|---|---|
| US-31 CA1 | bici 30 min | 0 |
| US-31 CA2 | bici 31 min | 50 |
| US-31 CA3 | bici 46 min | 100 |
| US-31 CA4 | bici minutos=31 (30 min 01 s) | 50 |
| US-31 CA5 | bici 45 min | 50 |
| US-32 CA1 | patinete 10 min | 200 |
| US-32 CA2 | patinete 1 min | 65 |
| US-32 CA3 | patinete minutos=6 (5 min 01 s) | 140 |

Ejecución (`npx vitest run src/domain/tarifas.test.ts` en apps/api): ROJO. Falla al cargar `./tarifas.js` porque el módulo aún no existe (0 tests ejecutados).
