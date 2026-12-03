# busqueda-vehiculos Specification

## Purpose

Define la búsqueda de vehículos visibles de la flota de BiciCampus: qué vehículos se devuelven, con qué filtros, en qué orden y con qué marcas de reservabilidad y batería baja. Cubre E1 R1, R5, R6 y R7.

## Requirements

### Requirement: Vehículos visibles ordenados por id
`GET /api/vehiculos` SHALL responder 200 con un array JSON de vehículos `{ id, tipo, estacionId, estado, bateria, reservable, bateriaBaja }` ordenados por id (E1 R7). SHALL devolver solo vehículos presentes (`DISPONIBLE`, `RESERVADO`, `AVERIADO`) situados en una estación activa; los `EN_USO` y los de estaciones inactivas no aparecen nunca, con o sin filtros (E1 R1, D4).

#### Scenario: US-5 CA1 Sin filtros devuelve la flota presente ordenada por id
- **WHEN** u1 hace `GET /api/vehiculos` con los datos semilla
- **THEN** recibe 200 con 80 vehículos ordenados por id (B-001 … B-060, P-001 … P-020)

#### Scenario: US-5 CA6 Los vehículos de una estación inactiva no se muestran
- **WHEN** existe un vehículo B-061 asignado a ST-09 (`activa = false`) y u1 hace `GET /api/vehiculos`
- **THEN** B-061 no aparece en la respuesta

#### Scenario: US-9 CA1 Los vehículos EN_USO no aparecen
- **WHEN** B-001 pasa a `EN_USO` con `estacionId = null` y u1 hace `GET /api/vehiculos`
- **THEN** recibe 79 vehículos y B-001 no aparece

#### Scenario: US-9 CA2 Los vehículos EN_USO no aparecen con soloDisponibles=false
- **WHEN** B-001 pasa a `EN_USO` con `estacionId = null` y u1 hace `GET /api/vehiculos?tipo=BICI&soloDisponibles=false`
- **THEN** recibe 59 bicis y B-001 no aparece

### Requirement: Filtros combinables
Los filtros `tipo`, `estacionId`, `soloDisponibles` y `bateriaMin` SHALL combinarse con Y (E1 R5). `soloDisponibles=true` deja solo los vehículos `DISPONIBLE`. `bateriaMin` deja solo patinetes con `bateria >= bateriaMin`; las bicis nunca cumplen `bateriaMin`.

#### Scenario: US-5 CA2 Filtro por tipo
- **WHEN** u1 hace `GET /api/vehiculos?tipo=BICI`
- **THEN** recibe 60 vehículos, todos de tipo `BICI`

#### Scenario: US-5 CA3 Filtro por estación
- **WHEN** u1 hace `GET /api/vehiculos?estacionId=ST-07`
- **THEN** recibe B-051 a B-055 y P-018

#### Scenario: US-5 CA4 soloDisponibles excluye la bici averiada
- **WHEN** u1 hace `GET /api/vehiculos?estacionId=ST-08&soloDisponibles=true`
- **THEN** recibe B-056 a B-059, P-019 y P-020 (B-060 queda fuera)

#### Scenario: US-5 CA5 Combinación con Y
- **WHEN** u1 hace `GET /api/vehiculos?tipo=PATINETE&estacionId=ST-01`
- **THEN** recibe P-001, P-002, P-003 y P-004

#### Scenario: US-6 CA1 Filtro de batería (ejemplo de la épica)
- **WHEN** u1 hace `GET /api/vehiculos?tipo=PATINETE&bateriaMin=20`
- **THEN** recibe P-001 a P-017 (17 patinetes) y P-018, P-019 y P-020 quedan fuera

#### Scenario: US-6 CA2 Límite: 20 % entra, 19 % no
- **WHEN** u1 hace `GET /api/vehiculos?tipo=PATINETE&bateriaMin=20`
- **THEN** la respuesta incluye P-017 y no incluye P-018

#### Scenario: US-6 CA3 Bicis con bateriaMin (ejemplo de la épica)
- **WHEN** u1 hace `GET /api/vehiculos?tipo=BICI&bateriaMin=50`
- **THEN** recibe 200 con lista vacía

#### Scenario: US-6 CA4 bateriaMin sin tipo solo devuelve patinetes
- **WHEN** u1 hace `GET /api/vehiculos?bateriaMin=90`
- **THEN** recibe P-001, P-002 y P-003 y ninguna bici

#### Scenario: US-6 CA5 bateriaMin combinado con estacionId (Y)
- **WHEN** u1 hace `GET /api/vehiculos?bateriaMin=20&estacionId=ST-07`
- **THEN** recibe 200 con lista vacía

### Requirement: Validación de filtros y estación
Un filtro con forma inválida (`tipo` distinto de `BICI`/`PATINETE`, `soloDisponibles` distinto de `true`/`false`, `bateriaMin` no entero o fuera de 0–100) SHALL responder 422 con `{ code: "VALIDACION", message }` (D6). Un `estacionId` inexistente o de una estación inactiva SHALL responder 404 con `{ code: "NO_ENCONTRADO", message }` (D3). La forma SHALL validarse antes que la existencia de la estación (D11).

#### Scenario: US-6 CA6 bateriaMin fuera de rango
- **WHEN** u1 hace `GET /api/vehiculos?bateriaMin=101`
- **THEN** recibe 422 con `code = "VALIDACION"`

#### Scenario: US-9 CA3 Filtrar por una estación inactiva
- **WHEN** u1 hace `GET /api/vehiculos?estacionId=ST-09`
- **THEN** recibe 404 con `code = "NO_ENCONTRADO"`

#### Scenario: US-9 CA4 Dos fallos a la vez: estación inactiva y bateriaMin inválido
- **WHEN** u1 hace `GET /api/vehiculos?estacionId=ST-09&bateriaMin=101`
- **THEN** recibe 422 con `code = "VALIDACION"`

### Requirement: Batería baja y reservabilidad
Cada vehículo SHALL llevar `bateriaBaja` (booleano): `true` solo en patinetes con `bateria < 20` (E1 R6, D7). Cada vehículo SHALL llevar `reservable` (booleano): `true` solo si está `DISPONIBLE` y no tiene `bateriaBaja` (D8, D12). Los patinetes con batería baja se muestran igualmente.

#### Scenario: US-7 CA1 P-018 con 19 % es batería baja
- **WHEN** u1 hace `GET /api/vehiculos?tipo=PATINETE&estacionId=ST-07`
- **THEN** P-018 aparece con `reservable = false` y `bateriaBaja = true`

#### Scenario: US-7 CA2 Límite: P-017 con 20 % es reservable
- **WHEN** u1 hace `GET /api/vehiculos?tipo=PATINETE&estacionId=ST-06`
- **THEN** P-017 aparece con `reservable = true` y `bateriaBaja = false`

#### Scenario: US-7 CA3 Batería muy baja también se muestra
- **WHEN** u1 hace `GET /api/vehiculos?tipo=PATINETE&estacionId=ST-08`
- **THEN** P-019 y P-020 aparecen con `reservable = false` y `bateriaBaja = true`

#### Scenario: US-7 CA4 Una bici DISPONIBLE es reservable y no lleva bateriaBaja
- **WHEN** u1 hace `GET /api/vehiculos?tipo=BICI&estacionId=ST-01`
- **THEN** B-001 aparece con `reservable = true` y `bateriaBaja = false`
