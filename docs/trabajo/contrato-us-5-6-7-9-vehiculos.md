# Contrato us-5-6-7-9-vehiculos (ejemplos comprobados contra la semilla)

Cabecera `X-Usuario-Id: u1`.

## GET /api/vehiculos
Query opcional, combinable con Y: `tipo` (BICI|PATINETE), `estacionId`, `soloDisponibles` (true|false), `bateriaMin` (entero 0-100; solo patinetes).
200: array ordenado por id de `{ id, tipo, estacionId, estado, bateria, reservable, bateriaBaja }`; solo presentes (no EN_USO) en estaciones activas.
Ejemplo `?tipo=PATINETE&estacionId=ST-07` -> `[{"id":"P-018","tipo":"PATINETE","estacionId":"ST-07","estado":"DISPONIBLE","bateria":19,"reservable":false,"bateriaBaja":true}]`
Errores:
- `?bateriaMin=101` -> 422 `{"code":"VALIDACION","message":"Too big: expected number to be <=100"}`
- `?estacionId=ST-09` -> 404 `{"code":"NO_ENCONTRADO","message":"Estación no encontrada"}`
- `?estacionId=ST-09&bateriaMin=101` -> 422 (la forma antes que la existencia).
