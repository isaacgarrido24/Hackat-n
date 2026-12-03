# Contrato US-14: vehículos no disponibles (R2)

Afecta a `POST /api/vehiculos/:id/reservar` y `POST /api/vehiculos/:id/desbloquear`. Sin cambios en entradas ni en respuestas 2xx.

Error (`{ code, message }`):
- 409 `VEHICULO_NO_DISPONIBLE`: sin reserva, préstamo ni cambio de estado en estos casos:
  - Reservar o desbloquear un vehículo `AVERIADO` (p. ej. B-060 por u2).
  - Reservar o desbloquear un vehículo `EN_USO` (p. ej. reservar B-001 en uso por u1, siendo u2 quien reserva).
  - Reservar un vehículo `RESERVADO`, incluso por su propio titular (P-002 reservado por u1).

Caso válido:
- 201 al desbloquear un vehículo `RESERVADO` por el mismo usuario con reserva `ACTIVA` (P-002, u1).
