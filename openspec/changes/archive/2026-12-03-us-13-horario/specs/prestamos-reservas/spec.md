## ADDED Requirements

### Requirement: Horario de servicio
La API SHALL permitir reservar y desbloquear solo en el intervalo [07:00, 22:00) de Europe/Madrid, todos los días. Fuera de él SHALL responder 409 con `{ code: "FUERA_DE_SERVICIO", message }`, sin crear reserva ni préstamo ni cambiar estados.

#### Scenario: Desbloqueo de noche
- **GIVEN** son las 22:05 y B-003 está `DISPONIBLE`
- **WHEN** u1 hace `POST /api/vehiculos/B-003/desbloquear`
- **THEN** la respuesta es 409 con code `FUERA_DE_SERVICIO`

#### Scenario: Reserva de madrugada
- **GIVEN** son las 06:59 y B-003 está `DISPONIBLE`
- **WHEN** u1 hace `POST /api/vehiculos/B-003/reservar`
- **THEN** la respuesta es 409 con code `FUERA_DE_SERVICIO`
- **AND** B-003 sigue `DISPONIBLE` y no se crea ninguna reserva

#### Scenario: Límite de apertura
- **GIVEN** son las 07:00 y B-003 está `DISPONIBLE`
- **WHEN** u1 hace `POST /api/vehiculos/B-003/reservar`
- **THEN** la respuesta es 201

#### Scenario: Último minuto de servicio
- **GIVEN** son las 21:59 y B-003 está `DISPONIBLE`
- **WHEN** u1 hace `POST /api/vehiculos/B-003/desbloquear`
- **THEN** la respuesta es 201

#### Scenario: Las 22:00:00 exactas están fuera de servicio
- **GIVEN** son las 22:00:00 y B-003 está `DISPONIBLE`
- **WHEN** u1 hace `POST /api/vehiculos/B-003/desbloquear`
- **THEN** la respuesta es 409 con code `FUERA_DE_SERVICIO`

### Requirement: El horario se evalúa en Europe/Madrid
La API SHALL evaluar el horario de servicio en la hora local de Europe/Madrid, calculada a partir del reloj inyectable, sin depender de la zona horaria del servidor y respetando el cambio horario de invierno y verano.

#### Scenario: Hora local en invierno
- **GIVEN** el reloj inyectado marca 2026-12-01 21:30 Europe/Madrid (20:30Z)
- **WHEN** u1 hace `POST /api/vehiculos/B-003/desbloquear`
- **THEN** la respuesta es 201

#### Scenario: Hora local en verano
- **GIVEN** el reloj inyectado marca 2026-07-01 21:30 Europe/Madrid (19:30Z) y B-003 está `DISPONIBLE`
- **WHEN** u1 hace `POST /api/vehiculos/B-003/desbloquear`
- **THEN** la respuesta es 201
- **AND** a las 22:30 Europe/Madrid (20:30Z) la misma petición da 409 con code `FUERA_DE_SERVICIO`

### Requirement: El horario se valida antes que la disponibilidad
El horario de servicio SHALL comprobarse antes que el estado del vehículo, de modo que fuera de horario se responda `FUERA_DE_SERVICIO` aunque el vehículo tampoco esté disponible.

#### Scenario: Fuera de horario y vehículo no disponible
- **GIVEN** son las 22:05 y P-003 está `RESERVADO` por u1
- **WHEN** u2 hace `POST /api/vehiculos/P-003/desbloquear`
- **THEN** la respuesta es 409 con code `FUERA_DE_SERVICIO` y no `VEHICULO_NO_DISPONIBLE`
