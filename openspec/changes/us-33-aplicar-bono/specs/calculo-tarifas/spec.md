# Spec Delta

## ADDED Requirements

### Requirement: Tarifa con bono
El sistema SHALL calcular el importe con bono así: en BICI, con BASICO o PLUS, 0 céntimos hasta 60 minutos incluidos y después 50 céntimos por cada bloque de 15 minutos o fracción sobre los 60; en PATINETE con BASICO, igual que sin bono; en PATINETE con PLUS, el 50 % del importe estándar redondeado al céntimo con `.5` hacia arriba. `calcularImporte` SHALL NOT lanzar error con `bono` distinto de null.

#### Scenario: CA1 Bono PLUS en bici da 60 min gratis (US-33)
- **GIVEN** una BICI con bono PLUS y minutos = 90
- **WHEN** se calcula el importe
- **THEN** importeCent = 100 (60 gratis, 30 extra = 2 bloques)

#### Scenario: CA2 Bono PLUS en patinete da 50 % de descuento (US-33)
- **GIVEN** un PATINETE con bono PLUS y minutos = 10
- **WHEN** se calcula el importe
- **THEN** importeCent = 100 (200 x 50 %)

#### Scenario: CA8 BONO_BASICO en bici da 60 min gratis (US-33, derivado de la tabla de bonos de E3)
- **GIVEN** una BICI con bono BASICO y minutos = 90
- **WHEN** se calcula el importe
- **THEN** importeCent = 100 (60 gratis, 30 extra = 2 bloques)

#### Scenario: CA6 BONO_BASICO no cambia el patinete (US-33)
- **GIVEN** un PATINETE con bono BASICO y minutos = 10
- **WHEN** se calcula el importe
- **THEN** importeCent = 200

#### Scenario: CA7 El 50 % de PLUS redondea .5 hacia arriba (US-33)
- **GIVEN** un PATINETE con bono PLUS y minutos = 7 (155 c)
- **WHEN** se calcula el importe
- **THEN** importeCent = 78

### Requirement: Bono vigente al inicio del préstamo
El sistema SHALL proporcionar `bonoVigente(bonos, inicio)` que devuelva `'BASICO'`, `'PLUS'` o `null` según el bono cuyo `desde` y `hasta` (YYYY-MM-DD, ambos incluidos) contienen el día de `inicio` en Europe/Madrid. Cuenta el instante de inicio, no el de devolución.

#### Scenario: CA3 Bono caducado no se aplica (US-33)
- **GIVEN** el inicio 1-dic-2026 09:10 y un BONO_BASICO del 1 al 30-nov
- **WHEN** se calcula el bono vigente
- **THEN** bonoAplicado = null y una BICI de 60 min cuesta 100

#### Scenario: CA4 Cuenta el bono del instante de inicio (US-33)
- **GIVEN** un BONO_PLUS vigente el 14-dic-2026 y un inicio el 14-dic-2026 23:30 Europe/Madrid (22:30 UTC)
- **WHEN** se calcula el bono vigente
- **THEN** bonoAplicado = "PLUS" (el día es el 14) y una BICI de 60 min cuesta 0

#### Scenario: CA5 El bono cubre desde `desde` hasta `hasta`, ambos incluidos (US-33)
- **GIVEN** un BONO_PLUS del 15-nov al 14-dic-2026
- **WHEN** se calcula el bono vigente para inicios el 14-dic-2026 y el 15-dic-2026
- **THEN** el primero da "PLUS" y el segundo null
