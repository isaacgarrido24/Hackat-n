# Tests US-13 (change us-13-horario)

Fichero: apps/api/src/routes/horario.test.ts (el test unitario de domain/horario.ts lo escribe el implementador, tareas 1.1/1.2).

| Criterio | Test | Resultado en rojo |
|---|---|---|
| CA1 desbloqueo 22:05 | `[US-13] CA1` | falla: 201 en vez de 409 |
| CA2 reserva 06:59 | `[US-13] CA2` | falla: 201 en vez de 409 |
| CA3 reserva 07:00 | `[US-13] CA3` | pasa hoy (201) |
| CA4 desbloqueo 21:59 | `[US-13] CA4` | pasa hoy (201) |
| CA5 invierno 21:30 | `[US-13] CA5` | pasa hoy (201) |
| CA6 22:00:00 exactas | `[US-13] CA6` | falla: 201 en vez de 409 |
| Verano 21:30 (19:30Z) | `[US-13] Verano ... 201` | pasa hoy (201) |
| Verano 22:30 (20:30Z) | `[US-13] Verano ... 409` | falla: 201 en vez de 409 |
| R1 antes que R2 | `[US-13] R1 antes que R2` | falla: VEHICULO_NO_DISPONIBLE en vez de FUERA_DE_SERVICIO |

Resultado: 9 tests, 5 en rojo por aserción, 4 en verde (regresión de los límites dentro de servicio). Los 409 comprueban code, estado del vehículo sin cambios y que no se crea reserva ni préstamo.
