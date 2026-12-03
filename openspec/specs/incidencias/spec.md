# incidencias Specification

## Purpose

Permitir que un usuario avise de un problema en un vehículo mediante una incidencia con tipo y descripción, de modo que el operario pueda conocerla después y atenderla.

## Requirements

### Requirement: Reportar una incidencia sobre un vehículo
La API SHALL permitir `POST /api/vehiculos/:id/incidencias` con `{ tipo, descripcion }` y, si el vehículo existe, responder 201 con la incidencia creada en estado `ABIERTA`.

#### Scenario: Incidencia creada con todos sus campos
- **GIVEN** son las 09:10 del martes 1-dic-2026 y B-004 está `DISPONIBLE`
- **WHEN** u1 hace `POST /api/vehiculos/B-004/incidencias` con `{ tipo: "LUCES", descripcion: "Luz trasera no enciende" }`
- **THEN** la respuesta es 201
- **AND** el cuerpo trae `vehiculoId` = "B-004", `usuarioId` = "u1", `tipo` = "LUCES", `gravedad` = "LEVE", `estado` = "ABIERTA", `creadaEn` = las 09:10 de ese día y `resueltaEn` = `null`

### Requirement: Gravedad derivada del tipo
La incidencia SHALL tener gravedad `GRAVE` si su tipo es `FRENOS` o `PINCHAZO`, y `LEVE` si es `BATERIA`, `LUCES`, `CADENA` u `OTRO`. La gravedad no la elige el usuario.

#### Scenario: Pinchazo es grave
- **GIVEN** son las 09:10 y B-003 está `DISPONIBLE`
- **WHEN** u1 hace `POST /api/vehiculos/B-003/incidencias` con `{ tipo: "PINCHAZO", descripcion: "Rueda delantera pinchada" }`
- **THEN** la respuesta es 201 con `gravedad` = "GRAVE"

#### Scenario: Frenos es grave
- **GIVEN** son las 09:10 y B-005 está `DISPONIBLE`
- **WHEN** u1 hace `POST /api/vehiculos/B-005/incidencias` con `{ tipo: "FRENOS", descripcion: "Freno trasero flojo" }`
- **THEN** la respuesta es 201 con `gravedad` = "GRAVE"

#### Scenario: Los tipos restantes son leves
- **GIVEN** son las 09:10 y el vehículo indicado está `DISPONIBLE`
- **WHEN** u1 reporta con descripción "Descripción válida": `BATERIA` sobre P-018, `LUCES` sobre B-004, `CADENA` sobre B-005 u `OTRO` sobre B-006
- **THEN** cada respuesta es 201 con `gravedad` = "LEVE"

### Requirement: Vehículo inexistente
La API SHALL responder 404 con `{ code, message }` cuando el vehículo indicado no exista, sin crear ninguna incidencia.

#### Scenario: Reportar sobre un vehículo que no existe
- **GIVEN** no existe el vehículo B-999
- **WHEN** u1 hace `POST /api/vehiculos/B-999/incidencias` con `{ tipo: "LUCES", descripcion: "Luz trasera no enciende" }`
- **THEN** la respuesta es 404 con `{ code, message }`
- **AND** no se crea ninguna incidencia

### Requirement: Descripción obligatoria de 5 a 200 caracteres
La API SHALL rechazar con 422 y `{ code: "DESCRIPCION_INVALIDA", message }` el reporte cuya `descripcion` falte, tenga menos de 5 caracteres o tenga más de 200, sin crear ninguna incidencia.

#### Scenario: Descripción demasiado corta
- **GIVEN** son las 09:10 del martes 1-dic-2026 y B-005 está `DISPONIBLE`
- **WHEN** u1 hace `POST /api/vehiculos/B-005/incidencias` con `{ tipo: "OTRO", descripcion: "mal" }`
- **THEN** la respuesta es 422 con code `DESCRIPCION_INVALIDA`
- **AND** no se crea ninguna incidencia

#### Scenario: Descripción ausente
- **GIVEN** B-005 está `DISPONIBLE`
- **WHEN** u1 hace `POST /api/vehiculos/B-005/incidencias` con `{ tipo: "OTRO" }` sin `descripcion`
- **THEN** la respuesta es 422 con code `DESCRIPCION_INVALIDA`

#### Scenario: Cuatro caracteres se rechazan
- **GIVEN** B-005 está `DISPONIBLE`
- **WHEN** u1 envía `tipo: "OTRO"` con `descripcion: "abcd"` (4 caracteres)
- **THEN** la respuesta es 422 con code `DESCRIPCION_INVALIDA`

#### Scenario: Doscientos un caracteres se rechazan
- **GIVEN** B-005 está `DISPONIBLE`
- **WHEN** u1 envía `tipo: "OTRO"` con una `descripcion` de 201 caracteres
- **THEN** la respuesta es 422 con code `DESCRIPCION_INVALIDA`
- **AND** no se crea ninguna incidencia

### Requirement: Límites válidos de la descripción
La API SHALL aceptar con 201 un reporte cuya `descripcion` tenga exactamente 5 caracteres o exactamente 200.

#### Scenario: Cinco caracteres se aceptan
- **GIVEN** B-005 está `DISPONIBLE`
- **WHEN** u1 envía `tipo: "OTRO"` con `descripcion: "abcde"` (5 caracteres)
- **THEN** la respuesta es 201

#### Scenario: Doscientos caracteres se aceptan
- **GIVEN** B-005 está `DISPONIBLE`
- **WHEN** u1 envía `tipo: "OTRO"` con una `descripcion` de exactamente 200 caracteres
- **THEN** la respuesta es 201

### Requirement: BATERIA solo se reporta sobre patinetes
La API SHALL rechazar con 422 y `{ code: "TIPO_NO_APLICABLE", message }` el reporte de tipo `BATERIA` sobre un vehículo que no sea un patinete, sin crear ninguna incidencia. Los demás tipos SHALL seguir aceptándose sobre cualquier vehículo existente.

#### Scenario: Batería sobre una bici
- **GIVEN** B-005 es una `BICI` `DISPONIBLE`
- **WHEN** u1 hace `POST /api/vehiculos/B-005/incidencias` con `{ tipo: "BATERIA", descripcion: "Sin batería" }`
- **THEN** la respuesta es 422 con code `TIPO_NO_APLICABLE`
- **AND** no se crea ninguna incidencia

#### Scenario: Batería sobre un patinete
- **GIVEN** P-018 es un `PATINETE` `DISPONIBLE` con batería 19 %
- **WHEN** u1 hace `POST /api/vehiculos/P-018/incidencias` con `{ tipo: "BATERIA", descripcion: "Se apaga sola" }`
- **THEN** la respuesta es 201

#### Scenario: Otros tipos sí aplican a bicis
- **GIVEN** B-005 es una `BICI` `DISPONIBLE`
- **WHEN** u1 hace `POST /api/vehiculos/B-005/incidencias` con `{ tipo: "CADENA", descripcion: "Cadena suelta" }`
- **THEN** la respuesta es 201
