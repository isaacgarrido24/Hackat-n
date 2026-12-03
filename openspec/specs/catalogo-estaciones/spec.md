# catalogo-estaciones Specification

## Purpose
Define la consulta del catálogo de estaciones activas del campus: qué estaciones se listan, con qué campos y en qué orden. Cubre E1 R1 y R7 (US-1).

## Requirements

### Requirement: Listado de estaciones activas
`GET /api/estaciones` SHALL responder 200 con un array JSON de objetos `{ id, nombre, capacidad }`, uno por cada estación con `activa = true`, y SHALL omitir las estaciones inactivas. No requiere cabecera `X-Usuario-Id` más allá de la validación general de la plataforma.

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
