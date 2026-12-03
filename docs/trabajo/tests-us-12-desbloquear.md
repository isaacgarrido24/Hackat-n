# Tests US-12: desbloquear (en rojo)

Fichero: `apps/api/src/routes/desbloquear.test.ts` (no se tocan los tests de US-11).

| Criterio | Test |
|---|---|
| CA1 desbloqueo directo (201, EN_USO, BC-XXXX, inicio 09:10, EN_CURSO, origen/destino) | `[US-12] CA1 ...` |
| CA2 reserva propia a las 09:15 (`testClock`), reserva CONSUMIDA | `[US-12] CA2 ...` |
| CA3 reserva ajena: 409 `VEHICULO_NO_DISPONIBLE`, sin cambios ni préstamo | `[US-12] CA3 ...` |
| CA4 código único frente a `BC-7K3Q` insertado en BD y regex `^BC-[A-Z0-9]{4}$` | `[US-12] CA4 ...` |
| CA5 B-999: 404 `NO_ENCONTRADO`, message con el id, sin préstamo | `[US-12] CA5 ...` |
| Sin `X-Usuario-Id`: 422 `VALIDACION` | `[US-12] Sin cabecera ...` |

Ejecución: `npx vitest run src/routes/desbloquear.test.ts` -> 6 fallan, 0 pasan. Causa: endpoint inexistente (404 genérico "Recurso no encontrado"); sin errores de sintaxis ni de tipos.

Nota: la semilla ya trae 2 préstamos (u3), por eso los tests comparan conteos antes/después.

Commit: ver hash en el informe (`US-12: tests en rojo`).
