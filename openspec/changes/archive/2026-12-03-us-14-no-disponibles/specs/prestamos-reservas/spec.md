## ADDED Requirements

### Requirement: Estados no disponibles al desbloquear y reservar
La API SHALL responder 409 con `{ code: "VEHICULO_NO_DISPONIBLE", message }` cuando el vehículo esté `AVERIADO` o `EN_USO`, tanto al reservar como al desbloquear, sin crear reserva ni préstamo ni cambiar estados.

#### Scenario: Desbloquear un vehículo averiado
- **GIVEN** B-060 está `AVERIADO`
- **WHEN** u2 hace `POST /api/vehiculos/B-060/desbloquear`
- **THEN** la respuesta es 409 con code `VEHICULO_NO_DISPONIBLE`
- **AND** B-060 sigue `AVERIADO` y no se crea ningún préstamo

#### Scenario: Reservar un vehículo en uso
- **GIVEN** B-001 está `EN_USO` por u1
- **WHEN** u2 hace `POST /api/vehiculos/B-001/reservar`
- **THEN** la respuesta es 409 con code `VEHICULO_NO_DISPONIBLE`
- **AND** B-001 sigue `EN_USO` y no se crea ninguna reserva

### Requirement: Reservar un vehículo ya reservado por uno mismo
La API SHALL rechazar reservar un vehículo `RESERVADO` aunque el titular de la reserva sea el mismo usuario, con 409 `VEHICULO_NO_DISPONIBLE`.

#### Scenario: Reservar de nuevo la propia reserva
- **GIVEN** P-002 está `RESERVADO` por u1
- **WHEN** u1 hace `POST /api/vehiculos/P-002/reservar`
- **THEN** la respuesta es 409 con code `VEHICULO_NO_DISPONIBLE`

### Requirement: Desbloquear la propia reserva activa sigue siendo válido
La API SHALL permitir desbloquear un vehículo `RESERVADO` por el mismo usuario con una reserva `ACTIVA`.

#### Scenario: Desbloquear la reserva propia
- **GIVEN** P-002 está `RESERVADO` por u1 y la reserva sigue `ACTIVA`
- **WHEN** u1 hace `POST /api/vehiculos/P-002/desbloquear`
- **THEN** la respuesta es 201
