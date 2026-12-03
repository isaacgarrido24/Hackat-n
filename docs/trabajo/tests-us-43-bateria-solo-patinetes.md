# Tests en rojo de US-43: BATERIA solo sobre patinetes

Comando: `npm test` (api: vitest run). Resultado: 241 tests, 237 pasan y 4 fallan (los 4 nuevos de rechazo R2). Las otras 26 suites siguen en verde.

## apps/api/src/routes/incidencias-tipo.test.ts (HTTP, 11 tests)

| Test | Cubre | Resultado |
|---|---|---|
| semilla: B-005 BICI, P-018 PATINETE | Q-2 | pasa |
| CA1 BATERIA sobre B-005 | 422 TIPO_NO_APLICABLE y sin fila | ROJO (recibe 201) |
| CA2 BATERIA sobre P-018 | 201, fila creada | pasa (ya funciona) |
| CA3 CADENA sobre B-005 | 201 | pasa |
| CA3 FRENOS, PINCHAZO, LUCES, OTRO sobre B-005 (4) | otros tipos aceptados | pasan |
| Q-1 B-999 con BATERIA | 404 NO_ENCONTRADO | pasa |
| Q-1 BATERIA sobre B-005 con "mal" | 422 DESCRIPCION_INVALIDA | pasa |
| Q-1 tipo ALARMA | 422 VALIDACION | pasa |

## apps/api/src/domain/incidencias-tipo.test.ts (dominio, 12 tests)

| Test | Cubre | Resultado |
|---|---|---|
| semilla | Q-2 | pasa |
| BATERIA sobre bici lanza TIPO_NO_APLICABLE, sin fila | CA1 | ROJO (no lanza) |
| mensaje "El tipo BATERIA solo se puede reportar sobre un patinete" | Q-3 | ROJO (no lanza) |
| BATERIA sobre P-018 crea incidencia | CA2 | pasa |
| FRENOS, PINCHAZO, LUCES, CADENA, OTRO sobre bici (5) | CA3 | pasan |
| B-999 con BATERIA: NO_ENCONTRADO | Q-1 | pasa |
| BATERIA sobre bici con "mal": DESCRIPCION_INVALIDA | Q-1 | pasa |
| bici RESERVADO + BATERIA: TIPO_NO_APLICABLE | Q-4 | ROJO (no lanza) |

## Resumen

23 tests: 4 en rojo, 19 que ya pasaban (protegen el orden de Q-1 y que no haya regresiones). Los 4 rojos fallan por aserción (se esperaba 422 o DomainError y la bici acepta BATERIA con 201), no por sintaxis.
