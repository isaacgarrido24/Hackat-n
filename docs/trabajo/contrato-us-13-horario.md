# Contrato US-13: horario de servicio

Afecta a `POST /api/vehiculos/:id/reservar` y `POST /api/vehiculos/:id/desbloquear`. Sin cambios en entradas ni en respuestas 2xx.

Nuevo error (`{ code, message }`):
- 409 `FUERA_DE_SERVICIO`: la hora local en Europe/Madrid está fuera de [07:00:00, 22:00:00). Es la primera regla (R1), antes de `VEHICULO_NO_DISPONIBLE`. Sin cambios de estado ni filas nuevas. El `message` no es contrato.
