## ADDED Requirements

### Requirement: Usuario bloqueado no puede reservar ni desbloquear
La API SHALL rechazar reservar y desbloquear a un usuario que el puerto de bloqueos declare bloqueado en el instante actual, con 409 y `{ code: "USUARIO_BLOQUEADO", message }`, sin crear reserva ni préstamo ni cambiar estados.

#### Scenario: Reservar estando bloqueado
- **GIVEN** el puerto de bloqueos declara bloqueado a u3 y B-004 está `DISPONIBLE`
- **WHEN** u3 hace `POST /api/vehiculos/B-004/reservar`
- **THEN** la respuesta es 409 con code `USUARIO_BLOQUEADO`
- **AND** B-004 sigue `DISPONIBLE` y no se crea ninguna reserva

#### Scenario: Desbloquear estando bloqueado
- **GIVEN** el puerto de bloqueos declara bloqueado a u3 y B-004 está `DISPONIBLE`
- **WHEN** u3 hace `POST /api/vehiculos/B-004/desbloquear`
- **THEN** la respuesta es 409 con code `USUARIO_BLOQUEADO`
- **AND** B-004 sigue `DISPONIBLE` y no se crea ningún préstamo

#### Scenario: Un usuario no bloqueado no se ve afectado
- **GIVEN** el puerto de bloqueos declara bloqueado a u3 y no a u1
- **WHEN** u1 hace `POST /api/vehiculos/B-004/reservar`
- **THEN** la respuesta es 201

### Requirement: Sin implementación de bloqueos nadie está bloqueado
Cuando no se inyecte ninguna implementación del puerto de bloqueos, la API SHALL usar una por defecto que no bloquea a ningún usuario.

#### Scenario: Implementación por defecto
- **GIVEN** no hay implementación de bloqueos inyectada
- **WHEN** u1 hace `POST /api/vehiculos/B-004/reservar`
- **THEN** la respuesta es 201

### Requirement: El bloqueo se valida después de la disponibilidad y antes del límite y la batería
El bloqueo de usuario SHALL comprobarse después del estado del vehículo (R2), antes del límite de un vehículo por usuario (R4) y antes de la batería mínima (R5).

#### Scenario: Vehículo no disponible gana al bloqueo
- **GIVEN** el puerto declara bloqueado a u3 y P-003 está `RESERVADO` por u2
- **WHEN** u3 hace `POST /api/vehiculos/P-003/desbloquear`
- **THEN** la respuesta es 409 con code `VEHICULO_NO_DISPONIBLE` y no `USUARIO_BLOQUEADO`

#### Scenario: El bloqueo gana al límite de un vehículo
- **GIVEN** el puerto declara bloqueado a u3, que además tiene un préstamo `EN_CURSO`
- **WHEN** u3 hace `POST /api/vehiculos/B-004/reservar`
- **THEN** la respuesta es 409 con code `USUARIO_BLOQUEADO` y no `PRESTAMO_ACTIVO`

#### Scenario: El bloqueo gana a la batería
- **GIVEN** el puerto declara bloqueado a u3 y P-018 está `DISPONIBLE` con batería 19 %
- **WHEN** u3 hace `POST /api/vehiculos/P-018/desbloquear`
- **THEN** la respuesta es 409 con code `USUARIO_BLOQUEADO` y no `BATERIA_INSUFICIENTE`
