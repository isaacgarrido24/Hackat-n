## ADDED Requirements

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
