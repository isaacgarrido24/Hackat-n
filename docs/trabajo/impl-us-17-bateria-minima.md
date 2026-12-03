# Implementación US-17: batería mínima

## Tocado
- Nuevo `apps/api/src/domain/bateria.ts`: `BATERIA_MINIMA = 20` y validador genérico `bateriaSuficiente` (patinete con batería < 20 o nula da `BATERIA_INSUFICIENTE`; bicis sin límite; message "Batería N %, mínimo 20 %").
- `reservas.ts` y `prestamos.ts`: `bateriaSuficiente` insertado tras R2 en `validadoresReservar` y `validadoresDesbloquear`.
- `docs/trabajo/contrato-us-17-bateria-minima.md`.

## Tests
- `npm run build` OK. `npm test`: 13 ficheros, 97 tests en verde (bateria.test.ts de rutas 6/6; horario, desbloquear, bonos, prestamos de US-11 a US-13 en verde).

## Desviaciones
- Tareas 1.1 y 1.2 (test unitario `apps/api/src/domain/bateria.test.ts`) NO hechas: el hook guardia impide al implementador escribir ficheros `*.test.ts`. Quedan sin marcar en tasks.md; debe escribirlas el probador (o autorizarse la excepción).
- Sin commit, según instrucción.
