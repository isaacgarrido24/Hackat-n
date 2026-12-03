# Tests US-41: reportar una incidencia sobre un vehículo

| Criterio | Fichero de test | Resultado (en rojo) |
|---|---|---|
| Tabla tipo -> gravedad (6 tipos) y TIPOS_INCIDENCIA | apps/api/src/domain/incidencias.test.ts | Falla: no existe `./incidencias.js` |
| reportarIncidencia (IN-002, ABIERTA, creadaEn 2026-12-01T08:10:00.000Z, resueltaEn null) y NO_ENCONTRADO | apps/api/src/domain/incidencias.test.ts | Falla: no existe `./incidencias.js` |
| CA1 PINCHAZO en B-003 y FRENOS en B-005: 201 GRAVE | apps/api/src/routes/incidencias.test.ts | Falla por aserción: 404 en lugar de 201 |
| CA2 BATERIA/P-018, LUCES/B-004, CADENA/B-005, OTRO/B-006: 201 LEVE | apps/api/src/routes/incidencias.test.ts | Falla por aserción: 404 en lugar de 201 |
| CA3 campos completos LUCES en B-004 con u1 | apps/api/src/routes/incidencias.test.ts | Falla por aserción: 404 en lugar de 201 |
| CA4 B-999: 404 NO_ENCONTRADO, sin incidencia creada | apps/api/src/routes/incidencias.test.ts | Pasa ya (la ruta no existe y el 404 genérico coincide); se vuelve significativo al existir la ruta |
| Tarea 2.2 sin X-Usuario-Id: 422 VALIDACION | apps/api/src/routes/incidencias.test.ts | Falla por aserción: 404 en lugar de 422 |
| Tarea 2.2 tipo desconocido: 422 VALIDACION | apps/api/src/routes/incidencias.test.ts | Falla por aserción: 404 en lugar de 422 |

Ejecución: `npx vitest run src/domain/incidencias.test.ts src/routes/incidencias.test.ts` (desde apps/api).
Resultado: 2 ficheros fallidos; 9 tests fallan y 1 pasa (CA4); los 8 tests de dominio no llegan a ejecutarse porque falta el módulo.
No se comprueba el estado del vehículo (lo añade US-46).
