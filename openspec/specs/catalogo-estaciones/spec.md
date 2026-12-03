# catalogo-estaciones Specification

## Purpose
Define la consulta del catálogo de estaciones activas del campus: qué estaciones se listan, con qué campos y en qué orden. Cubre E1 R1 y R7 (US-1).

## Requirements

### Requirement: Listado de estaciones activas
`GET /api/estaciones` SHALL responder 200 con un array JSON de objetos `{ id, nombre, capacidad, bicisDisponibles, patinetesDisponibles, docksLibres, semaforo }`, uno por cada estación con `activa = true`, y SHALL omitir las estaciones inactivas. No requiere cabecera `X-Usuario-Id` más allá de la validación general de la plataforma.

#### Scenario: CA1 El listado excluye la estación inactiva
- **WHEN** u1 hace `GET /api/estaciones` con los datos semilla (8 estaciones activas y ST-09 con `activa = false`)
- **THEN** recibe 200 con 8 estaciones y ST-09 no aparece en la lista

#### Scenario: CA2 Una estación desactivada desaparece del listado
- **WHEN** ST-07 pasa a `activa = false` y u1 hace `GET /api/estaciones`
- **THEN** recibe 200 con 7 estaciones y ST-07 no aparece en la lista

### Requirement: Orden por nombre con collation es-ES
El listado SHALL ordenarse por `nombre` con la collation `es-ES`, de modo que las vocales con tilde se ordenan junto a su vocal base y no al final.

#### Scenario: CA3 Orden por nombre con collation es-ES
- **WHEN** u1 hace `GET /api/estaciones` con los datos semilla
- **THEN** los nombres llegan en este orden: "Acceso Camino de Vera", "Ágora", "Área Deportiva", "Biblioteca General", "CPI", "ETSA", "ETSID", "ETSINF"

### Requirement: Disponibilidad de cada estación
Para cada estación, `bicisDisponibles` y `patinetesDisponibles` SHALL contar solo los vehículos de ese tipo en estado `DISPONIBLE` situados en la estación (E1 R3). `docksLibres` SHALL ser `capacidad` menos los vehículos presentes en la estación; son presentes los estados `DISPONIBLE`, `RESERVADO` y `AVERIADO`, no `EN_USO` (E1 R2). El listado y la ficha SHALL dar las mismas cifras.

#### Scenario: US-2 CA1 Cifras de ST-01 en el listado
- **WHEN** u1 hace `GET /api/estaciones` con los datos semilla
- **THEN** ST-01 tiene `bicisDisponibles = 10`, `patinetesDisponibles = 4` y `docksLibres = 2`

#### Scenario: US-2 CA2 Una bici averiada no cuenta como disponible pero ocupa dock
- **WHEN** u1 hace `GET /api/estaciones/ST-08` con los datos semilla (B-060 `AVERIADO`, capacidad 16)
- **THEN** `bicisDisponibles = 4`, `patinetesDisponibles = 2` y `docksLibres = 9`

#### Scenario: US-2 CA3 Un vehículo RESERVADO ocupa dock y no es disponible
- **WHEN** B-001 de ST-01 pasa a `RESERVADO` y u1 hace `GET /api/estaciones/ST-01`
- **THEN** `bicisDisponibles = 9`, `patinetesDisponibles = 4` y `docksLibres = 2`

#### Scenario: US-2 CA4 Un vehículo EN_USO no ocupa dock
- **WHEN** B-001 pasa a `EN_USO` con `estacionId = null` y u1 hace `GET /api/estaciones/ST-01`
- **THEN** `bicisDisponibles = 9`, `patinetesDisponibles = 4` y `docksLibres = 3`

#### Scenario: US-2 CA5 Otras estaciones de la semilla
- **WHEN** u1 hace `GET /api/estaciones` con los datos semilla
- **THEN** ST-02 tiene `docksLibres = 3` y ST-07 tiene `bicisDisponibles = 5`, `patinetesDisponibles = 1` y `docksLibres = 6`

### Requirement: Semáforo de estación
Cada estación del listado y de la ficha SHALL llevar `semaforo` con valor `VACIA` si no tiene ningún vehículo `DISPONIBLE`, `LLENA` si `docksLibres = 0` y `NORMAL` en otro caso. Si se cumplen `VACIA` y `LLENA` a la vez, SHALL ser `LLENA` (E1 R4, D7).

#### Scenario: US-3 CA1 Semáforo NORMAL en la semilla
- **WHEN** u1 hace `GET /api/estaciones` con los datos semilla
- **THEN** ST-01 tiene `semaforo = "NORMAL"`

#### Scenario: US-3 CA2 VACIA sin ningún vehículo DISPONIBLE
- **WHEN** los 6 vehículos de ST-07 (capacidad 12) están en `RESERVADO` o `AVERIADO` y u1 hace `GET /api/estaciones`
- **THEN** ST-07 tiene `docksLibres = 6` y `semaforo = "VACIA"`

#### Scenario: US-3 CA3 LLENA con docksLibres = 0
- **WHEN** ST-04 (capacidad 12) tiene 12 vehículos presentes, 9 de ellos `DISPONIBLE`, y u1 hace `GET /api/estaciones`
- **THEN** ST-04 tiene `docksLibres = 0` y `semaforo = "LLENA"`

#### Scenario: US-3 CA4 Límite: un dock libre es NORMAL
- **WHEN** ST-04 (capacidad 12) tiene 11 vehículos presentes, 9 de ellos `DISPONIBLE`, y u1 hace `GET /api/estaciones`
- **THEN** ST-04 tiene `docksLibres = 1` y `semaforo = "NORMAL"`

#### Scenario: US-3 CA5 Doble condición: gana LLENA
- **WHEN** ST-04 (capacidad 12) tiene 12 vehículos presentes, ninguno `DISPONIBLE`, y u1 hace `GET /api/estaciones`
- **THEN** ST-04 tiene `docksLibres = 0` y `semaforo = "LLENA"`

### Requirement: Ficha de una estación
`GET /api/estaciones/:id` SHALL responder 200 con el objeto de la estación activa (los mismos campos que el listado) más `vehiculos`: los vehículos presentes en ella (`DISPONIBLE`, `RESERVADO`, `AVERIADO`; D2) ordenados por id (E1 R7), cada uno con la forma `{ id, tipo, estacionId, estado, bateria, reservable, bateriaBaja }` de la búsqueda de vehículos. SHALL responder 404 con `{ code: "NO_ENCONTRADO", message }` si la estación no existe o está inactiva (E1 R1, D1).

#### Scenario: US-4 CA1 Ficha de ST-08 con avería
- **WHEN** u1 hace `GET /api/estaciones/ST-08` con los datos semilla
- **THEN** recibe 200 con `bicisDisponibles = 4`, `patinetesDisponibles = 2`, `docksLibres = 9` y la lista de vehículos incluye B-060 con estado `AVERIADO`

#### Scenario: US-4 CA2 La ficha incluye todos los vehículos presentes
- **WHEN** B-001 de ST-01 pasa a `RESERVADO`, B-002 pasa a `EN_USO` con `estacionId = null` y u1 hace `GET /api/estaciones/ST-01`
- **THEN** la lista incluye B-001 (`RESERVADO`) y no incluye B-002

#### Scenario: US-4 CA3 Vehículos ordenados por id
- **WHEN** u1 hace `GET /api/estaciones/ST-07` con los datos semilla
- **THEN** los vehículos llegan en el orden B-051, B-052, B-053, B-054, B-055, P-018

#### Scenario: US-4 CA4 Estación inactiva
- **WHEN** u1 hace `GET /api/estaciones/ST-09`
- **THEN** recibe 404 con `code = "NO_ENCONTRADO"`

#### Scenario: US-4 CA5 Estación inexistente
- **WHEN** u1 hace `GET /api/estaciones/ST-99`
- **THEN** recibe 404 con `code = "NO_ENCONTRADO"`
