# Contrato us-19-orden-errores

Sin endpoints nuevos. Fija el orden de errores en reservar y desbloquear (primer error gana):

1. R1 `FUERA_DE_SERVICIO` (horario)
2. R2 `VEHICULO_NO_DISPONIBLE`
3. R3 `USUARIO_BLOQUEADO`
4. R4 `PRESTAMO_ACTIVO`
5. R5 `BATERIA_INSUFICIENTE`
6. R6 reserva caducada (solo desbloquear)

Implementado en `validadoresReservar` (reservas.ts) y `validadoresDesbloquear` (prestamos.ts).
