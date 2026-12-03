# Contrato US-21: validar la devolución

`POST /api/prestamos/:id/devolver` (rol: USUARIO). Entrada y salida 200 sin cambios respecto a US-20.

Errores nuevos (`{ code, message }`, todos 409, no cambian ni préstamo ni vehículo):
- 409 `NO_ES_TITULAR`: el usuario de `X-Usuario-Id` no es el titular del préstamo.
- 409 `ESTACION_NO_OPERATIVA`: la estación destino está inactiva o no existe.
- 409 `ESTACION_LLENA`: la estación destino no tiene docks libres (capacidad menos vehículos DISPONIBLE, RESERVADO o AVERIADO presentes).

Orden de validación: 422 `VALIDACION`, 404 `NO_ENCONTRADO`, 409 `PRESTAMO_YA_FINALIZADO`, `NO_ES_TITULAR`, `ESTACION_NO_OPERATIVA`, `ESTACION_LLENA`. Si fallan varias, se devuelve la primera.
