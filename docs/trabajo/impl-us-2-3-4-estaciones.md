# Implementación us-2-3-4-estaciones

Tocado (apps/api/src): disponibilidad.ts, vehiculo-publico.ts (nuevo, compartido), vehiculo-estados.ts (ESTADOS_PRESENTES), routes/estaciones.ts.
Sin desviaciones de la spec; tests no editados. Tasks marcadas.

Resultado: `npx vitest run` de los tests del change y estaciones.test.ts: 3 ficheros, 38 tests en verde (15 disponibilidad, 20 vehiculos, 3 US-1).
`npm test`: 26 ficheros, 215 tests pasados. `npm run build`: OK (tsc --noEmit y vite build).
