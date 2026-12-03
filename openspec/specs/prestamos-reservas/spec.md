# prestamos-reservas Specification

## Purpose

Define cómo los usuarios reservan, desbloquean y devuelven vehículos de BiciCampus y qué reglas de negocio se validan en cada paso. Esta versión cubre solo la reserva de 10 minutos.

## Requirements

### Requirement: Reservar un vehículo disponible
La API SHALL permitir reservar un vehículo en estado `DISPONIBLE` mediante `POST /api/vehiculos/:id/reservar`. La respuesta SHALL ser 201 con el vehículo en estado `RESERVADO` y la reserva creada.

#### Scenario: Reserva de un patinete disponible
- **WHEN** son las 09:10, u1 no tiene reserva ni préstamo en curso y hace `POST /api/vehiculos/P-002/reservar` con P-002 `DISPONIBLE` y batería 96 %
- **THEN** la respuesta es 201 con el vehículo P-002 en estado `RESERVADO`
- **AND** existe una reserva `ACTIVA` de u1 sobre P-002 con `creadaEn` 09:10 y `expiraEn` 09:20

### Requirement: Duración de la reserva
Una reserva SHALL durar 10 minutos: `expiraEn` es `creadaEn` más 10 minutos, calculado con el reloj inyectable.

#### Scenario: Expiración a los 10 minutos
- **WHEN** u1 reserva un vehículo a las 09:10
- **THEN** la reserva tiene `expiraEn` a las 09:20 (Europe/Madrid)

### Requirement: Rechazar vehículos no disponibles
La API SHALL responder 409 con `{ code: "VEHICULO_NO_DISPONIBLE", message }` cuando se intente reservar un vehículo que no esté `DISPONIBLE`, y no SHALL crear ninguna reserva ni cambiar su estado.

#### Scenario: Vehículo ya reservado por otro
- **GIVEN** P-002 está `RESERVADO` por u1
- **WHEN** u2 hace `POST /api/vehiculos/P-002/reservar`
- **THEN** la respuesta es 409 con code `VEHICULO_NO_DISPONIBLE`
- **AND** P-002 sigue `RESERVADO` por u1 y no se crea otra reserva

### Requirement: Vehículo inexistente
La API SHALL responder 404 con `{ code, message }` cuando el vehículo indicado no exista.

#### Scenario: Reservar un vehículo inexistente
- **WHEN** u1 hace `POST /api/vehiculos/B-999/reservar` y B-999 no existe
- **THEN** la respuesta es 404 con `{ code, message }`
- **AND** no se crea ninguna reserva
