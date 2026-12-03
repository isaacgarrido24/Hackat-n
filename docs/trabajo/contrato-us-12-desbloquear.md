# Contrato US-12: desbloquear

`POST /api/vehiculos/:id/desbloquear` (cabecera `X-Usuario-Id` obligatoria, sin cuerpo).

Respuesta 201: `{ vehiculo: { id, tipo, estacionId, estado: "EN_USO", bateria }, prestamo: { codigo, vehiculoId, usuarioId, estacionOrigenId, estacionDestinoId: null, inicio, fin: null, minutos: null, estado: "EN_CURSO", excedido: false } }`. `codigo` = `BC-` + 4 caracteres `A-Z0-9`, único. `inicio` ISO UTC.

Errores (`{ code, message }`):
- 409 `VEHICULO_NO_DISPONIBLE`: el vehículo no está DISPONIBLE ni RESERVADO por el mismo usuario.
- 404 `NO_ENCONTRADO`: vehículo inexistente (el message incluye el id).
- 422 `VALIDACION`: falta `X-Usuario-Id` o el usuario no existe.

Efectos: vehículo a `EN_USO`; si desbloquea su reserva activa, ésta pasa a `CONSUMIDA`.
