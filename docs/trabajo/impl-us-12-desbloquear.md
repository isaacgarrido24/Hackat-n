# Implementación US-12: desbloquear

- Nuevo `apps/api/src/domain/prestamos.ts`: validador R2 `vehiculoDesbloqueable`, lista `validadoresDesbloquear`, `generarCodigoPrestamo` (reintento ante colisión, generador inyectable) y `desbloquearVehiculo` (transacción: préstamo EN_CURSO, vehículo EN_USO, reserva CONSUMIDA).
- `apps/api/src/routes/prestamos.ts`: ruta `POST /vehiculos/:id/desbloquear` (422 VALIDACION sin cabecera).
- Nuevo test de dominio `apps/api/src/domain/prestamos.test.ts` (validadores, formato y reintento del código, desbloqueo con reloj fijo).
- Contrato: `docs/trabajo/contrato-us-12-desbloquear.md`. Tareas marcadas en tasks.md.
- Tests: desbloquear.test.ts (6) y prestamos.test.ts (9) en verde.
- Desviaciones: ninguna. El id interno del préstamo es `PR-<uuid>` y no se expone en la respuesta.
