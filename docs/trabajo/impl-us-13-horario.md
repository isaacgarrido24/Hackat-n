# Implementación US-13: horario de servicio

## Tocado
- `apps/api/src/domain/horario.ts` (nuevo): `horaLocalMadrid` (Intl.DateTimeFormat, formatToParts, hourCycle h23, Europe/Madrid) y validador `dentroDeServicio`, intervalo [07:00:00, 22:00:00), error 409 `FUERA_DE_SERVICIO`.
- `apps/api/src/domain/reservas.ts` y `prestamos.ts`: `dentroDeServicio` primero en `validadoresReservar` y `validadoresDesbloquear`.
- `apps/api/src/domain/horario.test.ts` (nuevo): límites, verano e invierno, medianoche.
- `tasks.md`: todas las tareas marcadas.

## Tests
`npm run build` OK. `npm test`: api 12 ficheros, 91 tests en verde (horario.test.ts de rutas 9/9; desbloquear y reservas de US-11/US-12 en verde).

## Desviaciones
Ninguna. Sin commit ni push.
