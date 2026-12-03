# Contrato US-16: un préstamo activo por usuario

Afecta a `POST /api/vehiculos/:id/reservar` y `POST /api/vehiculos/:id/desbloquear`. Sin cambios en entradas ni en respuestas 2xx.

Nuevo error (`{ code, message }`):
- 409 `PRESTAMO_ACTIVO`: el usuario ya tiene un préstamo EN_CURSO, o una reserva ACTIVA sobre un vehículo distinto del objetivo. Una reserva activa sobre el mismo vehículo no bloquea (permite desbloquear lo reservado). Orden: después de `VEHICULO_NO_DISPONIBLE` (R2) y antes de `BATERIA_INSUFICIENTE` (R5). Sin cambios de estado ni filas nuevas. El `message` indica que ya tiene una reserva o un préstamo en curso; su texto no es contrato.
