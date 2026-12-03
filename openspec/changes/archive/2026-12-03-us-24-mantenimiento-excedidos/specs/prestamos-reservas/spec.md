## ADDED Requirements

### Requirement: El mantenimiento marca los préstamos que superan 4 h
La API SHALL exponer `POST /api/mantenimiento/ejecutar`, que marca `excedido = true` en cada préstamo `EN_CURSO` cuya duración, medida con el reloj inyectable, supere 4 h estrictas. El préstamo SHALL seguir `EN_CURSO`.

#### Scenario: Préstamo en curso de más de 4 h
- **GIVEN** u1 tiene un préstamo `EN_CURSO` iniciado a las 09:10
- **WHEN** a las 13:30 se hace `POST /api/mantenimiento/ejecutar`
- **THEN** la respuesta es de éxito
- **AND** el préstamo sigue `EN_CURSO` con `excedido = true`

#### Scenario: Préstamo de menos de 4 h
- **GIVEN** u1 tiene un préstamo `EN_CURSO` iniciado a las 09:10
- **WHEN** a las 13:00 se hace `POST /api/mantenimiento/ejecutar`
- **THEN** el préstamo tiene `excedido = false`

#### Scenario: Exactamente 4 h no se marca
- **GIVEN** u1 tiene un préstamo `EN_CURSO` iniciado a las 09:10
- **WHEN** a las 13:10 se hace `POST /api/mantenimiento/ejecutar`
- **THEN** el préstamo tiene `excedido = false`

### Requirement: El mantenimiento es repetible
Ejecutar el mantenimiento de nuevo SHALL dejar el préstamo ya marcado con `excedido = true`, sin cambiar su instante de exceso ni producir otros efectos.

#### Scenario: Segunda ejecución
- **GIVEN** el mantenimiento ya marcó el préstamo de u1 como excedido
- **WHEN** se vuelve a ejecutar `POST /api/mantenimiento/ejecutar`
- **THEN** el préstamo sigue con `excedido = true` y el instante de exceso no cambia

### Requirement: El mantenimiento no depende del rol ni de procesos externos
El endpoint de mantenimiento SHALL aceptar a cualquier usuario identificado, incluido un USUARIO, sin responder `ROL_NO_AUTORIZADO`, y su resultado SHALL depender solo del reloj inyectado.

#### Scenario: Un USUARIO lanza el mantenimiento
- **GIVEN** el reloj está inyectado y avanzado más de 4 h sobre el inicio de un préstamo `EN_CURSO` de u1
- **WHEN** u1 (rol USUARIO) hace `POST /api/mantenimiento/ejecutar`
- **THEN** la respuesta es de éxito y no `ROL_NO_AUTORIZADO`

### Requirement: El exceso cuenta desde inicio más 4 h
El instante desde el que un préstamo cuenta como excedido SHALL ser `inicio + 4 h`, no el momento en que el mantenimiento lo detecta. La respuesta del mantenimiento SHALL indicar ese instante para cada préstamo marcado.

#### Scenario: Instante del exceso
- **GIVEN** u1 tiene un préstamo `EN_CURSO` iniciado a las 09:10
- **WHEN** a las 13:30 se hace `POST /api/mantenimiento/ejecutar`
- **THEN** la respuesta indica para ese préstamo el instante de exceso 13:10 (hora de Madrid, ISO) y no 13:30
