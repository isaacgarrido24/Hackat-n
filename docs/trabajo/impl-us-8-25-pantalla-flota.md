# Impl us-8-25-pantalla-flota (capa web)

Ficheros nuevos en apps/web/src: api.ts, mensajes.ts, Estaciones.tsx, Vehiculos.tsx (filtros + lista), FichaVehiculo.tsx, App.tsx, styles.css. Modificado: main.tsx (renderiza App). Tasks 1.1 a 3.1 marcadas.

## Pruebas
- `npx vitest run` en apps/web (resuelve vitest 5.1.2 de la raíz): 9/9 en verde.
- `npm run build` en la raíz: verde (tsc + vite build; api tsc).
- Comprobación manual: proxy 5173 -> 3001 OK con curl (/api/estaciones, /api/vehiculos?tipo=PATINETE&estacionId=ST-07 devuelve P-018 con bateriaBaja). POST desbloquear P-018 como u1 devolvió PRESTAMO_ACTIVO (u1 ya tenía préstamo en la BD de dev), mapeado a mensaje en castellano.

## Problema abierto (entorno, no código)
`npm test` (y `npm test -w apps/web`) usa apps/web/node_modules/vitest 3.2.7, mientras `@testing-library/jest-dom/vitest` (hoisted en la raíz) importa vitest 5.1.2: los matchers jest-dom no se registran y fallan 5 de 9 tests ("Invalid Chai property: toHaveTextContent"). Con vitest 5.1.2 pasan los 9. Arreglo propuesto: en apps/web/package.json `"vitest": "^5.1.2"` (o alinear jest-dom) y `npm install` para deduplicar y actualizar el lock. No se ha aplicado: la ejecución de `npm install` fue denegada por el sistema de permisos.

## Vuelta 1
Hallazgo 1 (medio): el mensaje de éxito ya sale de la respuesta. En apps/web/src/api.ts se añaden los tipos `Reserva`, `Prestamo` y `RespuestaAccion`; en FichaVehiculo.tsx `textoExito` muestra «Reserva realizada: tienes hasta las HH:MM.» (de `reserva.expiraEn`, formateado en Europe/Madrid) o «Vehículo desbloqueado. Préstamo BC-XXXX. ¡Buen viaje!» (de `prestamo.codigo`).
Resultado: `npm test` en verde (28 ficheros, 253 tests); `npm run build` en verde (tsc + vite build; api tsc). Sin tocar tests ni config.
