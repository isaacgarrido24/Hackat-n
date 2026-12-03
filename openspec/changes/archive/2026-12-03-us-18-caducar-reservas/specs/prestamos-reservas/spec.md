## ADDED Requirements

### Requirement: El mantenimiento caduca las reservas vencidas
`POST /api/mantenimiento/ejecutar` SHALL pasar a `CADUCADA` toda reserva `ACTIVA` con `ahora >= expiraEn` y dejar `DISPONIBLE` su vehículo si estaba `RESERVADO`. Una reserva con `ahora < expiraEn` SHALL seguir `ACTIVA`. La respuesta SHALL conservar `marcados` e incluir `caducadas`.

#### Scenario: Caduca la reserva
- **GIVEN** u1 reservó P-002 a las 09:10 (`expiraEn` 09:20)
- **WHEN** a las 09:21 se hace `POST /api/mantenimiento/ejecutar`
- **THEN** la reserva pasa a `CADUCADA` y P-002 vuelve a `DISPONIBLE`
- **AND** la respuesta incluye la reserva en `caducadas`

#### Scenario: Una reserva vigente no caduca
- **GIVEN** u1 reservó P-002 a las 09:10 (`expiraEn` 09:20)
- **WHEN** a las 09:15 se hace `POST /api/mantenimiento/ejecutar`
- **THEN** la reserva sigue `ACTIVA` y P-002 sigue `RESERVADO`

### Requirement: Desbloquear una reserva caducada
Al desbloquear, la API SHALL responder 409 con `{ code: "RESERVA_CADUCADA", message }` cuando la reserva más reciente del usuario sobre ese vehículo esté caducada (`CADUCADA`, o `ACTIVA` con `ahora >= expiraEn`), aunque el vehículo esté `DISPONIBLE`. Esta validación SHALL aplicarse en último lugar, después de la batería.

#### Scenario: Reserva caducada y vehículo disponible
- **GIVEN** la reserva de u1 sobre P-002 está `CADUCADA` tras el mantenimiento de las 09:21 y P-002 está `DISPONIBLE`
- **WHEN** u1 hace `POST /api/vehiculos/P-002/desbloquear`
- **THEN** la respuesta es 409 con code `RESERVA_CADUCADA`

#### Scenario: Pasado el minuto 10 sin mantenimiento
- **GIVEN** u1 reservó P-002 a las 09:10 y nadie ha ejecutado el mantenimiento
- **WHEN** a las 09:21 u1 hace `POST /api/vehiculos/P-002/desbloquear`
- **THEN** la respuesta es 409 con code `RESERVA_CADUCADA`

### Requirement: Vigencia exacta de la reserva
Una reserva SHALL estar vigente solo si `ahora < expiraEn`.

#### Scenario: Un segundo antes de expirar
- **GIVEN** u1 reservó P-002 a las 09:10:00 (`expiraEn` 09:20:00)
- **WHEN** a las 09:19:59 u1 hace `POST /api/vehiculos/P-002/desbloquear`
- **THEN** la respuesta es 201

#### Scenario: A las 09:20:00 exactas
- **GIVEN** u1 reservó P-002 a las 09:10:00 (`expiraEn` 09:20:00)
- **WHEN** a las 09:20:00 u1 hace `POST /api/vehiculos/P-002/desbloquear`
- **THEN** la respuesta es 409 con code `RESERVA_CADUCADA`
