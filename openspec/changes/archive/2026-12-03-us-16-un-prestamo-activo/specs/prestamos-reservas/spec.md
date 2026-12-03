## ADDED Requirements

### Requirement: Una sola reserva o préstamo en curso por usuario
La API SHALL rechazar reservar o desbloquear a un usuario que ya tenga un préstamo `EN_CURSO` o una reserva `ACTIVA` sobre otro vehículo, con 409 y `{ code: "PRESTAMO_ACTIVO", message }`, sin crear reserva ni préstamo ni cambiar estados.

#### Scenario: Reservar con un préstamo en curso
- **GIVEN** u1 tiene B-001 en préstamo `EN_CURSO` y B-002 está `DISPONIBLE`
- **WHEN** u1 hace `POST /api/vehiculos/B-002/reservar`
- **THEN** la respuesta es 409 con code `PRESTAMO_ACTIVO`
- **AND** B-002 sigue `DISPONIBLE` y no se crea ninguna reserva

#### Scenario: Desbloquear con una reserva activa de otro vehículo
- **GIVEN** u1 tiene una reserva `ACTIVA` sobre P-002 y B-002 está `DISPONIBLE`
- **WHEN** u1 hace `POST /api/vehiculos/B-002/desbloquear`
- **THEN** la respuesta es 409 con code `PRESTAMO_ACTIVO`
- **AND** B-002 sigue `DISPONIBLE` y no se crea ningún préstamo

### Requirement: Solo cuentan los préstamos y reservas en curso
Un préstamo `FINALIZADO` SHALL NOT contar para el límite de un vehículo por usuario, y el límite SHALL aplicarse a cada usuario por separado.

#### Scenario: Tras devolver se puede volver a coger
- **GIVEN** u1 devolvió B-001 y su préstamo está `FINALIZADO`
- **WHEN** u1 hace `POST /api/vehiculos/B-002/desbloquear`
- **THEN** la respuesta es 201

#### Scenario: Otro usuario no se ve afectado
- **GIVEN** u1 tiene B-001 en préstamo `EN_CURSO`
- **WHEN** u2 hace `POST /api/vehiculos/B-002/desbloquear`
- **THEN** la respuesta es 201

### Requirement: La reserva propia del mismo vehículo no cuenta
La reserva `ACTIVA` del propio usuario sobre el vehículo que desbloquea SHALL NOT contar como reserva en curso a efectos del límite.

#### Scenario: Desbloquear mi propia reserva
- **GIVEN** u1 tiene una reserva `ACTIVA` sobre P-002 y son las 09:15
- **WHEN** u1 hace `POST /api/vehiculos/P-002/desbloquear`
- **THEN** la respuesta es 201 y no `PRESTAMO_ACTIVO`

### Requirement: El límite se valida tras la disponibilidad y antes de la batería
El límite de un vehículo por usuario SHALL comprobarse después del estado del vehículo (R2) y antes de la batería mínima (R5).

#### Scenario: Vehículo no disponible gana al límite
- **GIVEN** u1 tiene un préstamo `EN_CURSO` y P-003 está `RESERVADO` por u2
- **WHEN** u1 hace `POST /api/vehiculos/P-003/desbloquear`
- **THEN** la respuesta es 409 con code `VEHICULO_NO_DISPONIBLE` y no `PRESTAMO_ACTIVO`

#### Scenario: El límite gana a la batería
- **GIVEN** u1 tiene un préstamo `EN_CURSO` y P-018 está `DISPONIBLE` con batería 19 %
- **WHEN** u1 hace `POST /api/vehiculos/P-018/desbloquear`
- **THEN** la respuesta es 409 con code `PRESTAMO_ACTIVO` y no `BATERIA_INSUFICIENTE`
