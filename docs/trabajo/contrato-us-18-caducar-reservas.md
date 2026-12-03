# Contrato US-18: caducar reservas

`POST /api/mantenimiento/ejecutar` (sin cambios de entrada). Salida 200: `{ marcados, caducadas }`.
- `marcados`: igual que en US-24.
- `caducadas`: `[{ id, vehiculoId, expiraEn }]` con las reservas `ACTIVA` con `expira_en <= now` (comparación por milisegundos; `expiraEn` ISO UTC tal como está guardado). Pasan a `CADUCADA`; su vehículo pasa a `DISPONIBLE` solo si seguía `RESERVADO`. Una segunda ejecución devuelve `[]`.

`POST /api/vehiculos/:id/desbloquear`: nuevo error `RESERVA_CADUCADA` (409), validador R6, último de la lista. Se calcula sobre la reserva más reciente del usuario sobre ese vehículo (por `creada_en`): rechaza si está `CADUCADA` o `ACTIVA` con `now >= expira_en`. `CONSUMIDA` o sin reserva no bloquean. Sin efectos secundarios al rechazar.
