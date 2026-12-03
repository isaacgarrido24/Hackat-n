## ADDED Requirements

### Requirement: Orden de las validaciones al reservar y desbloquear
Al reservar y desbloquear, la API SHALL aplicar las validaciones en el orden horario de servicio (R1), vehículo disponible (R2), usuario bloqueado (R3), un solo préstamo o reserva en curso (R4), batería mínima (R5) y, solo al desbloquear, reserva caducada (R6), y SHALL responder únicamente con el error de la primera regla incumplida.

#### Scenario: Fuera de horario y vehículo averiado
- **GIVEN** son las 22:05 y B-060 está `AVERIADO`
- **WHEN** u2 hace `POST /api/vehiculos/B-060/desbloquear`
- **THEN** la respuesta es 409 con code `FUERA_DE_SERVICIO` y no `VEHICULO_NO_DISPONIBLE`

#### Scenario: Vehículo no disponible y préstamo activo
- **GIVEN** u1 tiene B-001 en préstamo `EN_CURSO` y B-060 está `AVERIADO`
- **WHEN** u1 hace `POST /api/vehiculos/B-060/reservar`
- **THEN** la respuesta es 409 con code `VEHICULO_NO_DISPONIBLE` y no `PRESTAMO_ACTIVO`

#### Scenario: Préstamo activo y batería baja
- **GIVEN** u1 tiene B-001 en préstamo `EN_CURSO` y P-018 está `DISPONIBLE` con batería 19 %
- **WHEN** u1 hace `POST /api/vehiculos/P-018/desbloquear`
- **THEN** la respuesta es 409 con code `PRESTAMO_ACTIVO` y no `BATERIA_INSUFICIENTE`

#### Scenario: Usuario bloqueado y batería baja
- **GIVEN** el puerto de usuario bloqueado declara bloqueado a u3 y P-018 tiene batería 19 %
- **WHEN** u3 hace `POST /api/vehiculos/P-018/desbloquear`
- **THEN** la respuesta es 409 con code `USUARIO_BLOQUEADO` y no `BATERIA_INSUFICIENTE`

#### Scenario: Préstamo activo y reserva caducada
- **GIVEN** la reserva de u1 sobre P-002 está `CADUCADA` y P-002 está `DISPONIBLE`
- **AND** u1 tiene después B-001 en préstamo `EN_CURSO`
- **WHEN** u1 hace `POST /api/vehiculos/P-002/desbloquear`
- **THEN** la respuesta es 409 con code `PRESTAMO_ACTIVO` y no `RESERVA_CADUCADA`

#### Scenario: Fuera de horario y reserva caducada
- **GIVEN** la reserva de u1 sobre P-002 está `CADUCADA` y son las 22:05
- **WHEN** u1 hace `POST /api/vehiculos/P-002/desbloquear`
- **THEN** la respuesta es 409 con code `FUERA_DE_SERVICIO` y no `RESERVA_CADUCADA`
