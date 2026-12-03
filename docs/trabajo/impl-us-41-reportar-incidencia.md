# Implementación US-41 (capa api)

## Hecho
- `apps/api/src/domain/incidencias.ts`: `TIPOS_INCIDENCIA`, `gravedadDeTipo`, `reportarIncidencia` (reloj como parámetro, id `IN-NNN` siguiente al máximo, estado ABIERTA, `creadaEn` ISO UTC, `resueltaEn` null, 404 vía `NO_ENCONTRADO`).
- `apps/api/src/routes/incidencias.ts`: `POST /vehiculos/:id/incidencias`; sin cabecera 422; zod solo valida la forma (tipo enum, descripcion string).
- `apps/api/src/routes/index.ts`: una línea de montaje (+ import), líneas existentes conservadas.
- `docs/trabajo/contrato-us-41-reportar-incidencia.md` y `tasks.md` marcado.

## Resultado
- `npm run build`: tsc sin errores.
- `npm test`: 21 ficheros, 160 tests en verde (web sin tests, passWithNoTests).

## Desviaciones
Ninguna. Sin commit, push ni merge.
