# Spec Delta

## ADDED Requirements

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
