# Contrato us-2-3-4-estaciones (ejemplos comprobados contra la semilla)

Cabecera `X-Usuario-Id: u1`. Errores: `{ code, message }`.

## GET /api/estaciones
200, array ordenado por nombre (es-ES), solo activas:
`{ id, nombre, capacidad, bicisDisponibles, patinetesDisponibles, docksLibres, semaforo }`
Ejemplo: `{"id":"ST-01","nombre":"Ágora","capacidad":16,"bicisDisponibles":10,"patinetesDisponibles":4,"docksLibres":2,"semaforo":"NORMAL"}`
`semaforo`: `LLENA` (docksLibres = 0, gana), `VACIA` (sin DISPONIBLE), `NORMAL`.

## GET /api/estaciones/:id
200: los mismos campos + `vehiculos` (DISPONIBLE, RESERVADO, AVERIADO; ordenados por id), cada uno
`{ id, tipo, estacionId, estado, bateria, reservable, bateriaBaja }`.
Ejemplo ST-08: `bicisDisponibles 4, patinetesDisponibles 2, docksLibres 9, semaforo NORMAL`; B-060 `AVERIADO`.
Primer vehículo: `{"id":"B-056","tipo":"BICI","estacionId":"ST-08","estado":"DISPONIBLE","bateria":null,"reservable":true,"bateriaBaja":false}`
404 `NO_ENCONTRADO` si no existe (ST-99) o está inactiva (ST-09).
