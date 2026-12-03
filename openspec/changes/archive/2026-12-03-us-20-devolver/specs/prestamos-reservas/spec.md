## ADDED Requirements

### Requirement: Devolver un vehículo y finalizar el préstamo
La API SHALL exponer `POST /api/prestamos/:id/devolver` con `{ estacionId }`. Para un préstamo `EN_CURSO`, SHALL responder 200 con el vehículo en estado `DISPONIBLE` en esa estación y con el préstamo `FINALIZADO` que incluye código, inicio, fin, `minutos`, `excedido` y `estacionDestinoId`.

#### Scenario: Devolución correcta
- **GIVEN** u1 desbloqueó B-001 a las 09:10 y su préstamo está `EN_CURSO`
- **AND** ST-05 está activa y tiene al menos un dock libre
- **WHEN** a las 09:50 u1 hace `POST /api/prestamos/:id/devolver` con `{ "estacionId": "ST-05" }`
- **THEN** la respuesta es 200 con el vehículo B-001 `DISPONIBLE` en ST-05
- **AND** el préstamo tiene código `BC-xxxx`, inicio 09:10, fin 09:50, `minutos` 40 y `excedido` false
- **AND** el préstamo queda `FINALIZADO` con `estacionDestinoId` ST-05

### Requirement: Los minutos se redondean hacia arriba
La API SHALL calcular `minutos` como los segundos transcurridos entre inicio y fin divididos entre 60 y redondeados hacia arriba.

#### Scenario: Medio minuto más
- **GIVEN** u1 desbloqueó B-001 a las 09:10:00
- **WHEN** a las 09:50:30 u1 devuelve en ST-05
- **THEN** `minutos` es 41

### Requirement: Se puede devolver fuera del horario de servicio
La API SHALL permitir devolver a cualquier hora; el horario de servicio no se aplica a la devolución.

#### Scenario: Devolución a las 22:30
- **GIVEN** u1 tiene un préstamo `EN_CURSO` de B-001 y son las 22:30
- **WHEN** u1 devuelve en ST-05, activa y con dock libre
- **THEN** la respuesta es 200 y el préstamo queda `FINALIZADO`

### Requirement: Un préstamo finalizado no se devuelve de nuevo
La API SHALL responder 409 con `{ code: "PRESTAMO_YA_FINALIZADO", message }` al devolver un préstamo `FINALIZADO`, sin cambiar el vehículo ni el préstamo.

#### Scenario: Segunda devolución
- **GIVEN** el préstamo de u1 sobre B-001 está `FINALIZADO`
- **WHEN** u1 vuelve a hacer `POST /api/prestamos/:id/devolver`
- **THEN** la respuesta es 409 con code `PRESTAMO_YA_FINALIZADO`
- **AND** el vehículo y el préstamo no cambian

### Requirement: Devolver un préstamo inexistente
La API SHALL responder 404 con `{ code, message }` cuando el préstamo no exista.

#### Scenario: Préstamo inexistente
- **GIVEN** no existe el préstamo `no-existe`
- **WHEN** u1 hace `POST /api/prestamos/no-existe/devolver` con `{ "estacionId": "ST-05" }`
- **THEN** la respuesta es 404 con `{ code, message }`
