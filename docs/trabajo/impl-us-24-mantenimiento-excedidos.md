# Implementación US-24: mantenimiento, préstamos excedidos

## Tocado
- Nuevo `apps/api/src/domain/mantenimiento.ts`: `marcarExcedidos(db, now)` e `isoMadrid` (ISO con offset de Madrid; no existía helper de offset, solo `horaLocalMadrid`).
- Nuevo `apps/api/src/routes/mantenimiento.ts` y registro en `routes/index.ts`: `POST /api/mantenimiento/ejecutar`.
- `docs/trabajo/contrato-us-24-mantenimiento-excedidos.md`.

## Tests
`npm run build` OK. `npm test`: 21 ficheros, 152 tests en verde (mantenimiento domain 5/5, routes 6/6).

## Desviaciones
- Ninguna. Las tareas 1.1 y 1.2 están cubiertas por los tests existentes del probador.
