# Tests US-16 (un préstamo activo) - en rojo

| Criterio | Fichero | Resultado hoy |
|---|---|---|
| CA1 reservar con préstamo EN_CURSO | apps/api/src/routes/prestamo-activo.test.ts | FALLA (201 en vez de 409) |
| CA2 desbloquear con reserva ACTIVA de otro | idem | FALLA (201 en vez de 409) |
| CA3 préstamo FINALIZADO no cuenta | idem | pasa (regresión) |
| CA4 otro usuario no afectado | idem | pasa (regresión) |
| CA5 reserva propia del mismo vehículo | idem | pasa (regresión) |
| R2 antes que R4 (desbloquear y reservar) | idem | pasan (regresión) |
| R4 antes que R5 (P-018 al 19 %) | idem | FALLA (BATERIA_INSUFICIENTE en vez de PRESTAMO_ACTIVO) |
| Validador sinPrestamoActivo (5 casos) | apps/api/src/domain/actividad.test.ts | FALLA: módulo ./actividad.js inexistente |

Ejecución: `npx vitest run src/routes/prestamo-activo.test.ts src/domain/actividad.test.ts` -> 3 fallos de aserción en API, 5 pasan; suite unitaria no carga.
