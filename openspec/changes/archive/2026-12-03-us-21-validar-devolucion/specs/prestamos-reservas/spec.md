## ADDED Requirements

### Requirement: Solo el titular puede devolver
La API SHALL responder 409 con `{ code: "NO_ES_TITULAR", message }` cuando quien devuelve no sea el titular del préstamo, sin cambiar el préstamo ni el vehículo.

#### Scenario: Devuelve otro usuario
- **GIVEN** u1 tiene un préstamo `EN_CURSO` de B-001
- **WHEN** u2 hace `POST /api/prestamos/:id/devolver` con `{ "estacionId": "ST-05" }`
- **THEN** la respuesta es 409 con code `NO_ES_TITULAR`
- **AND** el préstamo sigue `EN_CURSO` y B-001 sigue `EN_USO`

### Requirement: La estación de devolución debe existir y estar activa
La API SHALL responder 409 con `{ code: "ESTACION_NO_OPERATIVA", message }` cuando la estación esté inactiva o no exista, sin cambiar el préstamo ni el vehículo.

#### Scenario: Estación inactiva
- **GIVEN** ST-09 está inactiva
- **WHEN** u1 devuelve su préstamo con `{ "estacionId": "ST-09" }`
- **THEN** la respuesta es 409 con code `ESTACION_NO_OPERATIVA`

#### Scenario: Estación inexistente
- **GIVEN** no existe la estación ST-99
- **WHEN** u1 devuelve su préstamo con `{ "estacionId": "ST-99" }`
- **THEN** la respuesta es 409 con code `ESTACION_NO_OPERATIVA`

### Requirement: La estación de devolución debe tener un dock libre
La API SHALL responder 409 con `{ code: "ESTACION_LLENA", message }` cuando la estación no tenga docks libres. Los docks libres son la capacidad menos los vehículos `DISPONIBLE`, `RESERVADO` y `AVERIADO` presentes en la estación; los `EN_USO` no cuentan.

#### Scenario: Estación llena
- **GIVEN** ST-07 tiene 12 vehículos presentes y capacidad 12
- **WHEN** u1 devuelve su préstamo con `{ "estacionId": "ST-07" }`
- **THEN** la respuesta es 409 con code `ESTACION_LLENA`

#### Scenario: Un único dock libre
- **GIVEN** ST-07 tiene 11 vehículos presentes y capacidad 12
- **WHEN** u1 devuelve su préstamo con `{ "estacionId": "ST-07" }`
- **THEN** la respuesta es 200

### Requirement: Orden de las validaciones de devolución
La API SHALL aplicar las validaciones de devolución en el orden titular, estación operativa y dock libre, y responder solo con el error de la primera incumplida.

#### Scenario: Otro titular y estación llena
- **GIVEN** u1 es titular y ST-07 no tiene docks libres
- **WHEN** u2 devuelve el préstamo de u1 con `{ "estacionId": "ST-07" }`
- **THEN** la respuesta es 409 con code `NO_ES_TITULAR` y no `ESTACION_LLENA`

#### Scenario: Estación inactiva y llena
- **GIVEN** una estación está inactiva y no tiene docks libres
- **WHEN** u1 devuelve su préstamo en esa estación
- **THEN** la respuesta es 409 con code `ESTACION_NO_OPERATIVA` y no `ESTACION_LLENA`

#### Scenario: Otro titular y estación inactiva
- **GIVEN** u1 es titular y ST-09 está inactiva
- **WHEN** u2 devuelve el préstamo de u1 con `{ "estacionId": "ST-09" }`
- **THEN** la respuesta es 409 con code `NO_ES_TITULAR` y no `ESTACION_NO_OPERATIVA`
