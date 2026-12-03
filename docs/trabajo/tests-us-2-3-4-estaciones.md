# Tests US-2, US-3, US-4 (estaciones) en rojo

Fichero: `apps/api/src/routes/estaciones-disponibilidad.test.ts` (no se tocan los tests de US-1).

| Escenario | Test |
|---|---|
| US-2 CA1 a CA5 (cifras ST-01, ST-08 averiada, RESERVADO, EN_USO, ST-02/ST-07) | `[US-2] CA1` ... `[US-2] CA5` |
| US-3 CA1 a CA5 (NORMAL, VACIA, LLENA, límite 1 dock, doble condición) | `[US-3] CA1` ... `[US-3] CA5` |
| US-4 CA1 a CA5 (ficha ST-08, vehículos presentes, orden por id, ST-09 404, ST-99 404) | `[US-4] CA1` ... `[US-4] CA5` |

Los escenarios de listado de US-1 (CA1, CA2) ya están cubiertos por `estaciones.test.ts` (siguen en verde).

Ejecución: `npx vitest run src/routes/estaciones-disponibilidad.test.ts` -> 13 fallan, 2 pasan por casualidad (US-4 CA4 y CA5: el 404 genérico ya trae `NO_ENCONTRADO`). Causa: faltan campos de disponibilidad/semáforo y la ruta `/api/estaciones/:id`.
