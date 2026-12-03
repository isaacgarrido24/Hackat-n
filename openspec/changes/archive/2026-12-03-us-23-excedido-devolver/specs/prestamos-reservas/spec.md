## ADDED Requirements

### Requirement: La devolución marca el exceso de 4 h
Al devolver, la API SHALL marcar el préstamo `excedido = true` cuando su duración supere 4 h estrictas (ahora > inicio + 4 h), con `minutos` redondeados hacia arriba, y `excedido = false` en caso contrario. Un préstamo ya marcado como excedido por el mantenimiento SHALL seguir excedido.

#### Scenario: Préstamo de 4 h 20 min
- **GIVEN** u1 desbloqueó un vehículo a las 09:10
- **WHEN** a las 13:30 u1 lo devuelve en una estación activa con dock libre
- **THEN** el préstamo queda con `excedido` true y `minutos` 260

#### Scenario: Exactamente 4 h no es exceso
- **GIVEN** u1 desbloqueó a las 09:10
- **WHEN** a las 13:10 u1 devuelve (240 min)
- **THEN** `excedido` es false

#### Scenario: Un segundo más de 4 h es exceso
- **GIVEN** u1 desbloqueó a las 09:10:00
- **WHEN** a las 13:10:01 u1 devuelve
- **THEN** `excedido` es true

#### Scenario: Préstamo corto
- **GIVEN** u1 desbloqueó B-001 a las 09:10
- **WHEN** a las 09:50 u1 devuelve
- **THEN** `excedido` es false

#### Scenario: Ya marcado por el mantenimiento
- **GIVEN** el mantenimiento marcó como excedido el préstamo de u1
- **WHEN** u1 lo devuelve
- **THEN** `excedido` sigue siendo true

### Requirement: El exceso de la devolución cuenta desde inicio más 4 h
La respuesta de devolver SHALL incluir `excesoDesde` en el préstamo: el instante `inicio + 4 h` (ISO con offset de Madrid) si está excedido, y `null` si no. No SHALL ser el momento de la devolución.

#### Scenario: Instante del exceso
- **GIVEN** u1 desbloqueó un vehículo a las 09:10
- **WHEN** a las 13:30 u1 lo devuelve
- **THEN** el préstamo indica `excesoDesde` 13:10 (hora de Madrid) y no 13:30

#### Scenario: Sin exceso
- **GIVEN** u1 desbloqueó a las 09:10
- **WHEN** a las 09:50 u1 devuelve
- **THEN** `excesoDesde` es null
