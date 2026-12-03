## ADDED Requirements

### Requirement: Batería mínima del patinete
La API SHALL exigir una batería de al menos el 20 % para reservar o desbloquear un patinete. Con menos, SHALL responder 409 con `{ code: "BATERIA_INSUFICIENTE", message }`, sin crear reserva ni préstamo ni cambiar estados.

#### Scenario: Desbloqueo con batería al 19 %
- **GIVEN** P-018 está `DISPONIBLE` con batería 19 %
- **WHEN** u1 hace `POST /api/vehiculos/P-018/desbloquear`
- **THEN** la respuesta es 409 con code `BATERIA_INSUFICIENTE`
- **AND** P-018 sigue `DISPONIBLE` y no se crea ningún préstamo

#### Scenario: Reserva con batería al 19 %
- **GIVEN** P-018 está `DISPONIBLE` con batería 19 %
- **WHEN** u1 hace `POST /api/vehiculos/P-018/reservar`
- **THEN** la respuesta es 409 con code `BATERIA_INSUFICIENTE`
- **AND** P-018 sigue `DISPONIBLE` y no se crea ninguna reserva

#### Scenario: Batería al 20 % exacto
- **GIVEN** P-017 está `DISPONIBLE` con batería 20 %
- **WHEN** u1 hace `POST /api/vehiculos/P-017/desbloquear`
- **THEN** la respuesta es 201

### Requirement: Las bicis no tienen límite de batería
La API SHALL ignorar la batería mínima para las bicis, cuya batería es nula.

#### Scenario: Bici con batería nula
- **GIVEN** B-003 es una `BICI` con batería nula y está `DISPONIBLE`
- **WHEN** u1 hace `POST /api/vehiculos/B-003/desbloquear`
- **THEN** la respuesta es 201

### Requirement: La batería se valida después de la disponibilidad
La batería mínima SHALL comprobarse después del estado del vehículo (R2), de modo que un patinete no disponible responda `VEHICULO_NO_DISPONIBLE` aunque además tenga la batería baja.

#### Scenario: Patinete reservado por otro y con batería baja
- **GIVEN** P-018 está `RESERVADO` por u1 con batería 19 %
- **WHEN** u2 hace `POST /api/vehiculos/P-018/desbloquear`
- **THEN** la respuesta es 409 con code `VEHICULO_NO_DISPONIBLE` y no `BATERIA_INSUFICIENTE`
