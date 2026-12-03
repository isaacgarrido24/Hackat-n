# calculo-tarifas Specification

## Purpose

Calcular en céntimos enteros el importe de un viaje de BICI o PATINETE, con o sin bono (BASICO o PLUS), a partir de los minutos ya redondeados hacia arriba, y determinar el bono vigente al inicio del préstamo, como reglas de dominio puras reutilizables por la devolución.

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

### Requirement: Tope diario de tarifa
El sistema SHALL limitar el importe de un viaje a lo que falte hasta 600 céntimos de tarifa en el día natural de la devolución: `importeCent = min(importe tras bono, max(0, 600 - pagadoHoyCent))`. El bono se aplica antes que el tope. `calcularCargo` SHALL devolver `{ importeCent, recargoCent, bonoAplicado }`, con `bonoAplicado` igual al bono recibido.

#### Scenario: CA1 El viaje se limita a lo que falta hasta el tope (US-34)
- **GIVEN** pagadoHoyCent = 500 y un PATINETE sin bono con minutos = 10 (200 c)
- **WHEN** se calcula el cargo
- **THEN** importeCent = 100

#### Scenario: CA2 Límite exacto: se llega justo a 6,00 € (US-34)
- **GIVEN** pagadoHoyCent = 400 y un PATINETE sin bono con minutos = 10 (200 c)
- **WHEN** se calcula el cargo
- **THEN** importeCent = 200 y pagadoHoyCent + importeCent = 600

#### Scenario: CA3 Con el tope agotado el viaje cuesta 0 (US-34)
- **GIVEN** pagadoHoyCent = 600 y un PATINETE sin bono con minutos = 10
- **WHEN** se calcula el cargo
- **THEN** importeCent = 0

#### Scenario: CA5 El importe es el de después de bono y tope (US-34)
- **GIVEN** pagadoHoyCent = 500 y un PATINETE con bono PLUS con minutos = 10 (200 c, 100 c tras bono)
- **WHEN** se calcula el cargo
- **THEN** importeCent = 100

### Requirement: Lo pagado es el del día de la devolución
El sistema SHALL calcular `pagadoEnDia(prestamos, fin)` como la suma de `importeCent` (sin recargo) de los préstamos cuyo `fin` cae el mismo día natural en Europe/Madrid que `fin`. El día se obtiene con `hoyMadrid`; los préstamos con `fin` en otro día SHALL NOT contar.

#### Scenario: CA4 El día es el de la devolución (US-34)
- **GIVEN** un préstamo de 600 c con fin el 30-nov-2026 y una devolución el 1-dic-2026 a las 00:50 Madrid de una BICI con minutos = 60 sin bono (100 c)
- **WHEN** se calcula pagadoEnDia y el cargo
- **THEN** pagadoEnDia = 0 e importeCent = 100

#### Scenario: El cambio de día se evalúa en Madrid (US-34)
- **GIVEN** un préstamo con fin el 30-nov-2026 a las 23:30 Madrid y otro el 1-dic-2026 a las 00:30 Madrid
- **WHEN** se calcula pagadoEnDia con fin el 1-dic-2026 a las 00:50 Madrid
- **THEN** solo cuenta el segundo

### Requirement: Recargo por exceso de 4 h
El sistema SHALL devolver `recargoCent = 500` cuando el préstamo llega marcado `excedido` y 0 en otro caso. El recargo SHALL NOT contar para el tope ni para `pagadoEnDia`. `calcularCargo` SHALL NOT mirar los minutos para decidir el exceso: lo decide E2 (R12).

#### Scenario: CA1 Recargo tras el tope (US-35)
- **GIVEN** pagadoHoyCent = 0 y una BICI sin bono de 260 min marcada `excedido`
- **WHEN** se calcula el cargo
- **THEN** importeCent = 600 (800 c limitados por el tope) y recargoCent = 500 (total 1100)

#### Scenario: CA2 El recargo no cuenta para el tope (US-35)
- **GIVEN** el cargo del escenario CA1 devuelto el mismo día, de modo que pagadoHoyCent = 600, y una BICI sin bono con minutos = 60 (100 c)
- **WHEN** se calcula el cargo
- **THEN** importeCent = 0 y recargoCent = 0

#### Scenario: CA3 Sin exceso no hay recargo (US-35)
- **GIVEN** una BICI sin bono de 239 min no marcada `excedido`
- **WHEN** se calcula el cargo
- **THEN** recargoCent = 0
