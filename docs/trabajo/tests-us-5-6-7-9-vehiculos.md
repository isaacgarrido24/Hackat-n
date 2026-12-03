# Tests US-5, US-6, US-7, US-9 (vehículos) en rojo

Fichero: `apps/api/src/routes/vehiculos.test.ts`.

| Escenario | Test |
|---|---|
| US-5 CA1 a CA6 (sin filtros, tipo, estación, soloDisponibles, Y, estación inactiva) | `[US-5] CA1` ... `[US-5] CA6` |
| US-6 CA1 a CA6 (bateriaMin 20, límite P-017/P-018, bicis, sin tipo, con estación, 101 -> 422) | `[US-6] CA1` ... `[US-6] CA6` |
| US-7 CA1 a CA4 (P-018, P-017, P-019/P-020, B-001) | `[US-7] CA1` ... `[US-7] CA4` |
| US-9 CA1 a CA4 (EN_USO oculto, con soloDisponibles=false, ST-09 404, 422 antes que 404) | `[US-9] CA1` ... `[US-9] CA4` |

Ejecución: `npx vitest run src/routes/vehiculos.test.ts` -> 19 fallan, 1 pasa por casualidad (US-9 CA3: el 404 genérico ya trae `NO_ENCONTRADO`). Causa: la ruta `/api/vehiculos` no existe.
