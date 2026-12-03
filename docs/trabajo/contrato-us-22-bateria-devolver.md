# Contrato US-22: batería al devolver

`POST /api/prestamos/:id/devolver` (rol: USUARIO). Entrada, errores y orden de validación sin cambios respecto a US-21.

Salida 200: `vehiculo.bateria` es la batería tras el viaje y queda persistida en el mismo UPDATE del vehículo, dentro de la transacción.

Fórmula (R11), con `minutos` ya redondeados hacia arriba (los mismos que se guardan en el préstamo):
- PATINETE con batería no nula: `max(0, bateria - floor(minutos / 3))`.
- BICI o batería nula: sin cambios.
