# Contrato US-11: reservar

`POST /api/vehiculos/:id/reservar` (cabecera `X-Usuario-Id` obligatoria, sin cuerpo).

Respuesta 201: `{ vehiculo: { id, tipo, estacionId, estado: "RESERVADO", bateria }, reserva: { id, vehiculoId, usuarioId, creadaEn, expiraEn, estado: "ACTIVA" } }`. Fechas ISO UTC; `expiraEn` = `creadaEn` + 10 min.

Errores (`{ code, message }`):
- 409 `VEHICULO_NO_DISPONIBLE`: el vehículo no está DISPONIBLE.
- 404 `NO_ENCONTRADO`: vehículo inexistente (el message incluye el id).
- 422 `VALIDACION`: falta `X-Usuario-Id` o el usuario no existe.
