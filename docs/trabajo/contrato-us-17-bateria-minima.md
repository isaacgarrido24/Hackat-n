# Contrato US-17: batería mínima en patinetes

Afecta a `POST /api/vehiculos/:id/reservar` y `POST /api/vehiculos/:id/desbloquear`. Sin cambios en entradas ni en respuestas 2xx.

Nuevo error (`{ code, message }`):
- 409 `BATERIA_INSUFICIENTE`: el vehículo es un patinete con batería menor del 20 % (o nula). Se evalúa justo después de `VEHICULO_NO_DISPONIBLE` (R2). Sin cambios de estado ni filas nuevas. El `message` incluye el porcentaje actual y el mínimo; su texto no es contrato. Las bicis no tienen límite.
