## ADDED Requirements

### Requirement: La devolución descuenta la batería del patinete
Al devolver un patinete, la API SHALL bajar su batería `⌊minutos / 3⌋` puntos, con mínimo 0, donde `minutos` es la duración del préstamo redondeada hacia arriba. La respuesta SHALL mostrar la batería actualizada.

#### Scenario: Diez minutos de uso
- **GIVEN** u1 desbloqueó P-017 (batería 20 %) a las 09:10
- **WHEN** a las 09:20 u1 devuelve en una estación activa con dock libre
- **THEN** la batería de P-017 es 17 %
- **AND** la respuesta muestra `bateria` 17 en el vehículo

#### Scenario: Se agota exactamente
- **GIVEN** u1 desbloqueó P-017 (batería 20 %) a las 09:10
- **WHEN** a las 10:10 u1 devuelve (60 min)
- **THEN** la batería de P-017 es 0 %

#### Scenario: Nunca por debajo de 0
- **GIVEN** u1 desbloqueó P-017 (batería 20 %) a las 09:10
- **WHEN** a las 11:10 u1 devuelve (120 min)
- **THEN** la batería de P-017 es 0 % y no negativa

### Requirement: Menos de 3 minutos no gasta batería
La API SHALL dejar la batería sin cambios cuando el préstamo dure menos de 3 minutos.

#### Scenario: Dos minutos
- **GIVEN** u1 desbloqueó P-002 (batería 96 %) a las 09:10
- **WHEN** a las 09:12 u1 devuelve
- **THEN** la batería de P-002 sigue en 96 %

### Requirement: La batería de una bici no cambia
La API SHALL dejar la batería nula de una bici sin cambios al devolverla.

#### Scenario: Devolver una bici
- **GIVEN** u1 desbloqueó B-001 (batería nula) a las 09:10
- **WHEN** a las 09:50 u1 devuelve
- **THEN** la batería de B-001 sigue siendo nula
