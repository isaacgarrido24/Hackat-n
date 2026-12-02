# datos-semilla Specification

## Purpose

Define los datos semilla de E0 a E4 (usuarios, bonos, estaciones, flota, préstamos excedidos de u3 e incidencia de B-060) y que el seed sea repetible.

## Requirements

### Requirement: Usuarios y bonos semilla
`npm run seed` SHALL cargar u1 Laia Ferrer (USUARIO), u2 Marc Soler (USUARIO), u3 Nerea Climent
(USUARIO), u4 Pau Gisbert (OPERARIO) y u5 Joan Martí (GESTOR), y los bonos BONO_PLUS de u2
(2026-11-15 a 2026-12-14) y BONO_BASICO de u3 (2026-11-01 a 2026-11-30).

#### Scenario: Usuarios
- **WHEN** termina el seed
- **THEN** hay 5 usuarios con los roles indicados y u1 no tiene bono

### Requirement: Estaciones y flota semilla
El seed SHALL cargar 9 estaciones (ST-01…ST-08 activas, ST-09 inactiva con capacidad 8), 60 bicis
B-001…B-060 y 20 patinetes P-001…P-020 repartidos según la tabla de E1, todos `DISPONIBLE` salvo
B-060 `AVERIADO`. La batería de P-001…P-016 SHALL ser `100 − 4 × (n − 1)`; P-017 = 20, P-018 = 19,
P-019 = 10 y P-020 = 5. Las bicis tienen batería nula.

#### Scenario: Totales
- **WHEN** termina el seed
- **THEN** hay 80 vehículos, 112 docks en estaciones activas y ST-09 sin vehículos

#### Scenario: Baterías
- **WHEN** se consulta la batería
- **THEN** P-001 = 100, P-016 = 40, P-017 = 20, P-018 = 19, P-019 = 10 y P-020 = 5

### Requirement: Préstamos excedidos de u3
El seed SHALL cargar dos préstamos `FINALIZADO` de u3 con `excedido = true`, uno el 2-nov-2026 y
otro el 20-nov-2026, ambos de más de 4 h, con `bonoAplicado = BASICO`.

#### Scenario: Excesos
- **WHEN** termina el seed
- **THEN** u3 tiene exactamente dos préstamos excedidos, el 2 y el 20 de noviembre

### Requirement: Incidencia semilla
El seed SHALL cargar una incidencia `FRENOS`, `GRAVE`, `ABIERTA` sobre B-060, reportada por u2 el
2026-11-29, con descripción "Freno trasero sin respuesta".

#### Scenario: Incidencia de B-060
- **WHEN** termina el seed
- **THEN** existe esa única incidencia, abierta

### Requirement: Seed repetible
El seed SHALL poder ejecutarse varias veces dejando la base en el mismo estado.

#### Scenario: Doble ejecución
- **WHEN** se ejecuta `npm run seed` dos veces
- **THEN** los recuentos son idénticos
