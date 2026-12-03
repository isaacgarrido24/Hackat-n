# calculo-tarifas Specification

## Purpose

Calcular en céntimos enteros el importe estándar (sin bono) de un viaje de BICI o PATINETE a partir de los minutos ya redondeados hacia arriba, como regla de dominio pura reutilizable por la devolución.

## Requirements

### Requirement: Tarifa estándar de bici
El sistema SHALL calcular el importe de una BICI sin bono así: 0 céntimos hasta 30 minutos incluidos; a partir de ahí, 50 céntimos por cada bloque de 15 minutos o fracción sobre los 30 minutos. Los `minutos` llegan ya redondeados hacia arriba y el cálculo SHALL NOT redondearlos.

#### Scenario: CA1 Bici de 30 min es gratis (US-31)
- **GIVEN** una BICI sin bono con minutos = 30
- **WHEN** se calcula el importe
- **THEN** importeCent = 0

#### Scenario: CA2 Primer bloque de 15 min (US-31)
- **GIVEN** una BICI sin bono con minutos = 31
- **WHEN** se calcula el importe
- **THEN** importeCent = 50

#### Scenario: CA3 Bloques de 15 min o fracción (US-31)
- **GIVEN** una BICI sin bono con minutos = 46 (16 min extra = 2 bloques)
- **WHEN** se calcula el importe
- **THEN** importeCent = 100

#### Scenario: CA4 Los segundos ya vienen redondeados (US-31)
- **GIVEN** una BICI sin bono cuya duración real es 30 min 01 s y que llega con minutos = 31
- **WHEN** se calcula el importe
- **THEN** importeCent = 50

#### Scenario: CA5 Límite del segundo bloque (US-31)
- **GIVEN** una BICI sin bono con minutos = 45
- **WHEN** se calcula el importe
- **THEN** importeCent = 50 (15 min extra = 1 bloque)

### Requirement: Tarifa estándar de patinete
El sistema SHALL calcular el importe de un PATINETE sin bono como 50 céntimos de desbloqueo más 15 céntimos por minuto, sin minutos gratis.

#### Scenario: CA1 Patinete de 10 min (US-32)
- **GIVEN** un PATINETE sin bono con minutos = 10
- **WHEN** se calcula el importe
- **THEN** importeCent = 200

#### Scenario: CA2 Patinete de 1 min (US-32)
- **GIVEN** un PATINETE sin bono con minutos = 1
- **WHEN** se calcula el importe
- **THEN** importeCent = 65

#### Scenario: CA3 El patinete no tiene minutos gratis (US-32)
- **GIVEN** un PATINETE sin bono cuya duración real es 5 min 01 s y que llega con minutos = 6
- **WHEN** se calcula el importe
- **THEN** importeCent = 140
