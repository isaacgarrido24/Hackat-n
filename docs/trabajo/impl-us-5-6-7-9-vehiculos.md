# Implementación us-5-6-7-9-vehiculos

Tocado (apps/api/src): routes/vehiculos.ts, routes/index.ts (1 línea); reutiliza vehiculo-publico.ts y BATERIA_MINIMA.
Sin desviaciones de la spec; tests no editados. Tasks marcadas.

Resultado: `npx vitest run` de los tests del change y estaciones.test.ts: 3 ficheros, 38 tests en verde (15 disponibilidad, 20 vehiculos, 3 US-1).
`npm test`: 26 ficheros, 215 tests pasados. `npm run build`: OK (tsc --noEmit y vite build).
