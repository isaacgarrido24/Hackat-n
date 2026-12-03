# Proposal

## Why

Una reserva dura 10 minutos y, si no se usa, debe caducar y liberar el vehículo; si el usuario la usa tarde, debe saber que tiene que reservar de nuevo (historia US-18, issue #23, regla R6 de E2, decisiones PA-1 y PA-7). Hoy una reserva `ACTIVA` no caduca nunca.

## What Changes

- El mantenimiento (`POST /api/mantenimiento/ejecutar`) caduca las reservas `ACTIVA` con `ahora >= expiraEn`: pasan a `CADUCADA` y su vehículo, si sigue `RESERVADO`, vuelve a `DISPONIBLE`. Una reserva vigente (`ahora < expiraEn`) no se toca.
- Nueva regla R6, la última de la lista de desbloquear (tras la batería): si la reserva más reciente del usuario sobre ese vehículo está caducada, devuelve 409 `RESERVA_CADUCADA`, aunque el vehículo ya esté `DISPONIBLE`. Una reserva está caducada si está `CADUCADA`, o `ACTIVA` con `ahora >= expiraEn` aunque nadie haya ejecutado el mantenimiento.
- La reserva está vigente solo si `ahora < expiraEn`: a las 09:19:59 se puede desbloquear y a las 09:20:00 exactas ya no.
- La respuesta del mantenimiento conserva `marcados` y añade `caducadas`.

Fuera de alcance: el orden completo R1..R6 (US-19) y el marcado de excedidos (US-24, ya hecho).

## Capabilities

### New Capabilities

### Modified Capabilities
- `prestamos-reservas`: se añade la caducidad de reservas y su rechazo al desbloquear.

## Impact

- Código: función de dominio `caducarReservas`, validador R6 en `validadoresDesbloquear` y ampliación del handler de mantenimiento.
- API: sin endpoints nuevos; desbloquear puede responder `RESERVA_CADUCADA`; el mantenimiento añade `caducadas`.
- Datos: sin migraciones; usa `reservas.estado` y `expira_en`.
- Límite conocido: R4 (US-16) sigue contando como activa una reserva vencida hasta que se ejecute el mantenimiento.
