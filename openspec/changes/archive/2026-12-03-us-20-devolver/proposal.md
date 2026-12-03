# Proposal

## Why

Un USUARIO necesita devolver el vehículo en una estación para terminar su viaje (historia US-20, issue #25, regla R10 de E2, decisión PA-5). Sin devolución los préstamos no terminan nunca y E3 no puede calcular importes.

## What Changes

- Nuevo endpoint `POST /api/prestamos/:id/devolver` con cuerpo `{ estacionId }`: finaliza el préstamo y deja el vehículo `DISPONIBLE` en esa estación.
- Calcula `minutos` redondeando hacia arriba los segundos usados (09:10:00 a 09:50:30 son 41 min) y guarda `fin` y `estacionDestinoId`. `excedido` no cambia aquí (US-23).
- Se puede devolver fuera del horario de servicio (por ejemplo a las 22:30): R1 no se aplica.
- Devolver un préstamo ya `FINALIZADO` responde 409 `PRESTAMO_YA_FINALIZADO` (código nuevo, propuesto por la historia) y no cambia nada.
- Un préstamo inexistente responde 404 `NO_ENCONTRADO` (PA-5).
- Respuesta 200 con el vehículo actualizado y el préstamo (PA-8), con la misma forma que desbloquear.

Fuera de alcance: titular, estación operativa y dock libre (US-21), batería (US-22), exceso de 4 h (US-23) e importe (E3).

## Capabilities

### New Capabilities

### Modified Capabilities
- `prestamos-reservas`: se añade la devolución del vehículo.

## Impact

- Código: función de dominio `devolverVehiculo`, lista ordenada de validadores de devolución vacía (punto de inserción de US-21) y ruta nueva en `apps/api/src/routes/prestamos.ts`.
- API: endpoint nuevo y código de error nuevo `PRESTAMO_YA_FINALIZADO` (409 por defecto).
- Datos: sin migraciones; se usan `fin`, `minutos`, `estacion_destino_id` y `estado` de `prestamos`.
