# Contrato US-20: devolver un vehículo

`POST /api/prestamos/:id/devolver`. Cabecera `X-Usuario-Id` obligatoria; cuerpo `{ "estacionId": string }` obligatorio.

Respuesta 200:
`{ vehiculo: { id, tipo, estacionId, estado: "DISPONIBLE", bateria }, prestamo: { codigo, vehiculoId, usuarioId, estacionOrigenId, estacionDestinoId, inicio, fin, minutos, estado: "FINALIZADO", excedido: false } }`

`minutos = ceil((fin - inicio) / 60000)`, con `fin` = hora actual. Se puede devolver a cualquier hora. El préstamo pasa a FINALIZADO y el vehículo a DISPONIBLE en `estacionId`.

Errores (`{ code, message }`), por orden:
- 422 `VALIDACION`: falta la cabecera o `estacionId`.
- 404 `NO_ENCONTRADO`: el préstamo no existe.
- 409 `PRESTAMO_YA_FINALIZADO`: el préstamo ya estaba finalizado (código nuevo, pendiente de confirmar en G2); no cambia nada.

Fuera de alcance (US-21 a US-23, E3): titular, estación existente/con docks, batería, exceso e importe.
