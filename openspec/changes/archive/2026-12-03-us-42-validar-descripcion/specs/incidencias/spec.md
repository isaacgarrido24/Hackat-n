# Spec Delta

## ADDED Requirements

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
