# Tests US-17 (change us-17-bateria-minima)

Fichero: apps/api/src/routes/bateria.test.ts. El test unitario `bateriaSuficiente` está en apps/api/src/domain/bateria.test.ts (tareas 1.1/1.2) y lo escribió el probador tras la implementación, no el implementador (ver nota al final).

| Criterio | Test | Resultado en rojo |
|---|---|---|
| CA1 desbloqueo P-018 al 19 % | `[US-17] CA1` | falla: 201 en vez de 409 |
| CA2 desbloqueo P-017 al 20 % | `[US-17] CA2` | pasa hoy (201) |
| CA3 reserva P-018 al 19 % | `[US-17] CA3` | falla: 201 en vez de 409 |
| CA4 bici con batería nula | `[US-17] CA4` | pasa hoy (201) |
| R2 antes que R5 (desbloquear) | `[US-17] R2 antes que R5 al desbloquear` | pasa hoy |
| R2 antes que R5 (reservar) | `[US-17] R2 antes que R5 al reservar` | pasa hoy |

Resultado: 6 tests, 2 en rojo por aserción, 4 en verde (regresión). Los 409 comprueban code, estado sin cambios y que no se crea reserva ni préstamo (recuentos por diferencia).

Nota: el test unitario `apps/api/src/domain/bateria.test.ts` (tareas 1.1 y 1.2) se añadió tras la implementación porque el hook guardia impide al implementador escribir tests; se escribió solo a partir de spec y design. Resultado: 7 tests en verde.
