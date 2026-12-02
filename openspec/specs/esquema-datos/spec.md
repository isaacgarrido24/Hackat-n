# esquema-datos Specification

## Purpose

Define el esquema SQLite de BiciCampus (tablas de E0 a E4) y el módulo único de estados del vehículo, comunes a todas las épicas.

## Requirements

### Requirement: Tablas de E0 a E4
La base SQLite (`apps/api/data/bicicampus.db`, ignorada por git) SHALL definir las tablas `usuarios`,
`estaciones`, `vehiculos`, `reservas`, `prestamos`, `bonos` e `incidencias` con los campos de los
diccionarios de datos de E0–E4, incluidos `importeCent`, `recargoCent` y `bonoAplicado` en `prestamos`.
Los importes SHALL guardarse en céntimos enteros.

#### Scenario: Creación del esquema
- **WHEN** se inicializa una base vacía
- **THEN** existen las siete tablas con sus claves foráneas

#### Scenario: Base en memoria para tests
- **WHEN** un test abre la base con `:memory:`
- **THEN** el mismo esquema se crea sin tocar el fichero

### Requirement: Estados del vehículo en un único módulo
Los estados `DISPONIBLE`, `RESERVADO`, `EN_USO` y `AVERIADO` SHALL definirse en un solo módulo
del dominio, pensado para ampliarse sin tocar el resto.

#### Scenario: Una sola fuente
- **WHEN** otro módulo necesita un estado de vehículo
- **THEN** lo importa de ese módulo
