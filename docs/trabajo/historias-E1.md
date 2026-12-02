ESTADO: APROBADO

# Historias de la épica E1 · Estaciones y flota

Fuente: `docs/epicas/E1.md` (contexto en `docs/epicas/E0.md`). Numeración US-1 a US-9.
Rutas bajo `/api` (base común); los ejemplos de la épica las escriben sin prefijo.

## Decisiones de G1 (vuelta 1, tomadas por la persona)

- D1 (antes P1): el 404 devuelve `{ code: "NO_ENCONTRADO", message }` (el de la base común).
- D2 (P2): la ficha de estación incluye todos los vehículos presentes (DISPONIBLE, RESERVADO y AVERIADO), como en R2.
- D3 (P3): `GET /vehiculos?estacionId=ST-09` (estación inactiva) devuelve 404.
- D4 (P4): los vehículos EN_USO NO aparecen en `GET /vehiculos`.
- D5 (P5): ordenación por nombre con collation es-ES (Ágora cuenta como "A").
- D6 (P6): `bateriaMin` fuera de 0-100 devuelve 422 `VALIDACION`.
- D7 (P7): campos JSON `bateriaBaja: true` y `semaforo: "NORMAL"|"VACIA"|"LLENA"`.
- D8 (P8): `reservable` solo existe en patinetes (`false` con batería < 20); en bicis es `true` si están DISPONIBLE.
- D9 (P9): el selector de usuario de demo forma parte de la pantalla de E1 y envía la cabecera `X-Usuario-Id`.
- D10: el CA5 de US-6 queda como un único caso (`bateriaMin=20&estacionId=ST-07` da lista vacía porque P-018 tiene 19 %).
- D11 (P10, vuelta 2): si coinciden `estacionId` inactiva y `bateriaMin` fuera de rango, se valida primero la forma (422 `VALIDACION`) y luego la existencia de la estación (404).
- D12 (P11, vuelta 2): `reservable = false` en cualquier vehículo que no esté DISPONIBLE (además de patinetes con batería < 20).

---

## [US-1] Listar las estaciones activas ordenadas por nombre

Parte de la épica E1 · fichero: docs/epicas/E1.md

### Historia
Como **USUARIO** quiero **ver el listado de estaciones activas ordenado por nombre** para **saber qué estaciones hay en el campus**.

### Criterios de aceptación
```gherkin
Escenario: CA1 El listado excluye la estación inactiva   # Cubre R1 de E1
  Dado los datos semilla (8 estaciones activas y ST-09 con activa = false)
  Cuando u1 hace GET /estaciones
  Entonces recibe 200 con 8 estaciones
  Y ST-09 no aparece en la lista

Escenario: CA2 Una estación desactivada desaparece del listado   # Cubre R1 de E1
  Dado los datos semilla y ST-07 pasa a activa = false
  Cuando u1 hace GET /estaciones
  Entonces recibe 200 con 7 estaciones
  Y ST-07 no aparece en la lista

Escenario: CA3 Orden por nombre con collation es-ES   # Cubre R7 de E1
  Dado los datos semilla
  Cuando u1 hace GET /estaciones
  Entonces los nombres llegan en este orden: "Acceso Camino de Vera", "Ágora", "Área Deportiva", "Biblioteca General", "CPI", "ETSA", "ETSID", "ETSINF"
```

### Reglas de la épica que cubre
- E1 R1, E1 R7 (estaciones)

### Prioridad / Estimación / Dependencias
- Prioridad: alta · Estimación: S · Dependencias: base común archivada (esquema y semilla). Base de US-2, US-3 y US-4.

---

## [US-2] Mostrar la disponibilidad de cada estación

Parte de la épica E1 · fichero: docs/epicas/E1.md

### Historia
Como **USUARIO** quiero **ver en cada estación cuántas bicis y patinetes están disponibles y cuántos docks quedan libres** para **decidir a qué estación ir**.

### Criterios de aceptación
```gherkin
Escenario: CA1 Cifras de ST-01 en el listado   # Cubre R2 y R3 de E1
  Dado los datos semilla
  Cuando u1 hace GET /estaciones
  Entonces ST-01 tiene bicisDisponibles = 10, patinetesDisponibles = 4 y docksLibres = 2

Escenario: CA2 Una bici averiada no cuenta como disponible pero ocupa dock   # Cubre R2 y R3 de E1
  Dado los datos semilla (B-060 es AVERIADO en ST-08, capacidad 16)
  Cuando u1 hace GET /estaciones/ST-08
  Entonces bicisDisponibles = 4 y patinetesDisponibles = 2
  Y docksLibres = 9 (16 - 7)

Escenario: CA3 Un vehículo RESERVADO ocupa dock y no es disponible   # Cubre R2 y R3 de E1
  Dado los datos semilla y B-001 en ST-01 pasa a RESERVADO
  Cuando u1 hace GET /estaciones/ST-01
  Entonces bicisDisponibles = 9, patinetesDisponibles = 4 y docksLibres = 2

Escenario: CA4 Un vehículo EN_USO no ocupa dock   # Cubre R2 y R3 de E1
  Dado los datos semilla y B-001 pasa a EN_USO con estacionId = null
  Cuando u1 hace GET /estaciones/ST-01
  Entonces bicisDisponibles = 9, patinetesDisponibles = 4 y docksLibres = 3 (16 - 13)

Escenario: CA5 Otras estaciones de la semilla   # Cubre R2 y R3 de E1
  Dado los datos semilla
  Cuando u1 hace GET /estaciones
  Entonces ST-02 tiene docksLibres = 3 y ST-07 tiene bicisDisponibles = 5, patinetesDisponibles = 1 y docksLibres = 6
```

### Reglas de la épica que cubre
- E1 R2, E1 R3

### Prioridad / Estimación / Dependencias
- Prioridad: alta · Estimación: S · Dependencias: US-1. Los estados EN_USO, RESERVADO y AVERIADO los gestionan E2 y E4; aquí solo se leen.

---

## [US-3] Calcular el semáforo de cada estación

Parte de la épica E1 · fichero: docs/epicas/E1.md

### Historia
Como **USUARIO** quiero **ver un semáforo (`semaforo`: `VACIA`, `LLENA`, `NORMAL`) por estación** para **saber de un vistazo si habrá bici o hueco**.

### Criterios de aceptación
```gherkin
Escenario: CA1 Semáforo NORMAL en la semilla   # Cubre R4 de E1
  Dado los datos semilla
  Cuando u1 hace GET /estaciones
  Entonces ST-01 tiene semaforo = "NORMAL" (2 docks libres y vehículos disponibles)

Escenario: CA2 VACIA sin ningún vehículo DISPONIBLE   # Cubre R4 de E1
  Dado ST-07 (capacidad 12) con sus 6 vehículos en RESERVADO o AVERIADO, es decir, ninguno DISPONIBLE y docksLibres = 6
  Cuando u1 hace GET /estaciones
  Entonces ST-07 tiene semaforo = "VACIA"

Escenario: CA3 LLENA con docksLibres = 0   # Cubre R4 de E1
  Dado ST-04 (capacidad 12) con 12 vehículos presentes, 9 de ellos DISPONIBLE
  Cuando u1 hace GET /estaciones
  Entonces ST-04 tiene docksLibres = 0 y semaforo = "LLENA"

Escenario: CA4 Límite: un dock libre es NORMAL   # Cubre R4 de E1
  Dado ST-04 (capacidad 12) con 11 vehículos presentes, 9 de ellos DISPONIBLE
  Cuando u1 hace GET /estaciones
  Entonces ST-04 tiene docksLibres = 1 y semaforo = "NORMAL"

Escenario: CA5 Doble condición: gana LLENA   # Cubre R4 de E1
  Dado ST-04 (capacidad 12) con 12 vehículos presentes, ninguno DISPONIBLE (RESERVADO o AVERIADO)
  Cuando u1 hace GET /estaciones
  Entonces ST-04 tiene docksLibres = 0 y semaforo = "LLENA" (no "VACIA")
```

### Reglas de la épica que cubre
- E1 R4

### Prioridad / Estimación / Dependencias
- Prioridad: alta · Estimación: S · Dependencias: US-2.

---

## [US-4] Consultar la ficha de una estación con sus vehículos

Parte de la épica E1 · fichero: docs/epicas/E1.md

### Historia
Como **USUARIO** quiero **abrir la ficha de una estación con sus vehículos** para **elegir un vehículo concreto de esa estación**.

### Criterios de aceptación
```gherkin
Escenario: CA1 Ficha de ST-08 con avería   # Cubre R2 y R3 de E1
  Dado los datos semilla
  Cuando u1 hace GET /estaciones/ST-08
  Entonces recibe 200 con 4 bicis disponibles y 2 patinetes disponibles
  Y docksLibres = 9
  Y la lista de vehículos incluye B-060 con estado AVERIADO

Escenario: CA2 La ficha incluye todos los vehículos presentes   # Cubre R2 de E1
  Dado los datos semilla y B-001 en ST-01 pasa a RESERVADO y B-002 pasa a EN_USO con estacionId = null
  Cuando u1 hace GET /estaciones/ST-01
  Entonces la lista incluye B-001 (RESERVADO) y no incluye B-002

Escenario: CA3 Vehículos ordenados por id   # Cubre R7 de E1
  Dado los datos semilla
  Cuando u1 hace GET /estaciones/ST-07
  Entonces los vehículos llegan en el orden B-051, B-052, B-053, B-054, B-055, P-018

Escenario: CA4 Estación inactiva   # Cubre R1 de E1
  Dado los datos semilla (ST-09 con activa = false)
  Cuando u1 hace GET /estaciones/ST-09
  Entonces recibe 404 con code "NO_ENCONTRADO"

Escenario: CA5 Estación inexistente   # Cubre R1 de E1
  Dado los datos semilla
  Cuando u1 hace GET /estaciones/ST-99
  Entonces recibe 404 con code "NO_ENCONTRADO"
```

### Reglas de la épica que cubre
- E1 R1, E1 R2, E1 R3, E1 R7

### Prioridad / Estimación / Dependencias
- Prioridad: alta · Estimación: S · Dependencias: US-2, US-3 (mismas cifras en la ficha).

---

## [US-5] Buscar vehículos con filtros combinables

Parte de la épica E1 · fichero: docs/epicas/E1.md

### Historia
Como **USUARIO** quiero **buscar vehículos filtrando por `tipo`, `estacionId` y `soloDisponibles`** para **encontrar un vehículo concreto**.

### Criterios de aceptación
```gherkin
Escenario: CA1 Sin filtros devuelve la flota presente ordenada por id   # Cubre R5 y R7 de E1
  Dado los datos semilla
  Cuando u1 hace GET /vehiculos
  Entonces recibe 200 con 80 vehículos ordenados por id (B-001 … B-060, P-001 … P-020)

Escenario: CA2 Filtro por tipo   # Cubre R5 de E1
  Dado los datos semilla
  Cuando u1 hace GET /vehiculos?tipo=BICI
  Entonces recibe 60 vehículos, todos de tipo BICI

Escenario: CA3 Filtro por estación   # Cubre R5 de E1
  Dado los datos semilla
  Cuando u1 hace GET /vehiculos?estacionId=ST-07
  Entonces recibe B-051 a B-055 y P-018

Escenario: CA4 soloDisponibles excluye la bici averiada   # Cubre R5 de E1
  Dado los datos semilla (B-060 AVERIADO en ST-08)
  Cuando u1 hace GET /vehiculos?estacionId=ST-08&soloDisponibles=true
  Entonces recibe B-056 a B-059, P-019 y P-020 (B-060 queda fuera)

Escenario: CA5 Combinación con Y   # Cubre R5 de E1
  Dado los datos semilla
  Cuando u1 hace GET /vehiculos?tipo=PATINETE&estacionId=ST-01
  Entonces recibe P-001, P-002, P-003 y P-004

Escenario: CA6 Los vehículos de una estación inactiva no se muestran   # Cubre R1 de E1
  Dado los datos semilla y un vehículo B-061 asignado a ST-09 (activa = false)
  Cuando u1 hace GET /vehiculos
  Entonces B-061 no aparece en la respuesta
```

### Reglas de la épica que cubre
- E1 R1, E1 R5 (tipo, estacionId, soloDisponibles), E1 R7 (vehículos)

### Prioridad / Estimación / Dependencias
- Prioridad: alta · Estimación: M · Dependencias: US-1. Los casos EN_USO y estación inactiva como filtro están en US-9.

---

## [US-6] Filtrar patinetes por batería mínima

Parte de la épica E1 · fichero: docs/epicas/E1.md

### Historia
Como **USUARIO** quiero **filtrar con `bateriaMin` (0-100)** para **encontrar patinetes con batería suficiente**.

### Criterios de aceptación
```gherkin
Escenario: CA1 Filtro de batería (ejemplo de la épica)   # Cubre R5 de E1
  Dado los datos semilla
  Cuando u1 hace GET /vehiculos?tipo=PATINETE&bateriaMin=20
  Entonces recibe P-001 a P-017 (17 patinetes)
  Y P-018, P-019 y P-020 quedan fuera

Escenario: CA2 Límite: 20 % entra, 19 % no   # Cubre R5 de E1
  Dado los datos semilla (P-017 = 20 %, P-018 = 19 %)
  Cuando u1 hace GET /vehiculos?tipo=PATINETE&bateriaMin=20
  Entonces la respuesta incluye P-017 y no incluye P-018

Escenario: CA3 Bicis con bateriaMin (ejemplo de la épica)   # Cubre R5 de E1
  Dado los datos semilla
  Cuando u1 hace GET /vehiculos?tipo=BICI&bateriaMin=50
  Entonces recibe 200 con lista vacía (las bicis no tienen batería)

Escenario: CA4 bateriaMin sin tipo solo devuelve patinetes   # Cubre R5 de E1
  Dado los datos semilla
  Cuando u1 hace GET /vehiculos?bateriaMin=90
  Entonces recibe P-001, P-002 y P-003 (100, 96 y 92 %) y ninguna bici

Escenario: CA5 bateriaMin combinado con estacionId (Y)   # Cubre R5 de E1
  Dado los datos semilla (P-018 = 19 % en ST-07)
  Cuando u1 hace GET /vehiculos?bateriaMin=20&estacionId=ST-07
  Entonces recibe 200 con lista vacía

Escenario: CA6 bateriaMin fuera de rango   # Cubre R5 de E1
  Dado los datos semilla
  Cuando u1 hace GET /vehiculos?bateriaMin=101
  Entonces recibe 422 con code "VALIDACION"
```

### Reglas de la épica que cubre
- E1 R5 (bateriaMin)

### Prioridad / Estimación / Dependencias
- Prioridad: alta · Estimación: S · Dependencias: US-5.

---

## [US-7] Marcar los patinetes con batería baja como no reservables

Parte de la épica E1 · fichero: docs/epicas/E1.md

### Historia
Como **USUARIO** quiero **ver los patinetes con batería baja marcados y no reservables** para **no intentar reservar uno sin batería suficiente**.

### Criterios de aceptación
```gherkin
Escenario: CA1 P-018 con 19 % es batería baja   # Cubre R6 de E1
  Dado los datos semilla (P-018 = 19 % en ST-07)
  Cuando u1 hace GET /vehiculos?tipo=PATINETE&estacionId=ST-07
  Entonces P-018 aparece con reservable = false y bateriaBaja = true

Escenario: CA2 Límite: P-017 con 20 % es reservable   # Cubre R6 de E1
  Dado los datos semilla (P-017 = 20 % en ST-06)
  Cuando u1 hace GET /vehiculos?tipo=PATINETE&estacionId=ST-06
  Entonces P-017 aparece con reservable = true y sin bateriaBaja = true

Escenario: CA3 Batería muy baja también se muestra   # Cubre R6 de E1
  Dado los datos semilla (P-019 = 10 % y P-020 = 5 % en ST-08)
  Cuando u1 hace GET /vehiculos?tipo=PATINETE&estacionId=ST-08
  Entonces P-019 y P-020 aparecen con reservable = false y bateriaBaja = true

Escenario: CA4 Una bici DISPONIBLE es reservable y no lleva bateriaBaja   # Cubre R6 de E1
  Dado los datos semilla (B-001 DISPONIBLE con bateria = null)
  Cuando u1 hace GET /vehiculos?tipo=BICI&estacionId=ST-01
  Entonces B-001 aparece con reservable = true y sin bateriaBaja = true
```

### Reglas de la épica que cubre
- E1 R6

### Prioridad / Estimación / Dependencias
- Prioridad: alta · Estimación: S · Dependencias: US-5. E2 usará `reservable` en su flujo de reserva y aplicará su propio código de error; aquí solo se expone.

---

## [US-8] Ver el listado de estaciones y filtrar vehículos en la interfaz

Parte de la épica E1 · fichero: docs/epicas/E1.md

### Historia
Como **USUARIO** quiero **una pantalla en castellano con el listado de estaciones, los filtros de vehículos y el selector de usuario de demo** para **consultar la flota sin usar la API**.

### Criterios de aceptación
```gherkin
Escenario: CA1 Listado con cifras y semáforo   # Cubre R1, R2, R3, R4 y R7 de E1
  Dado los datos semilla
  Cuando u1 abre la pantalla de estaciones
  Entonces ve 8 estaciones ordenadas por nombre
  Y la fila de Ágora muestra 10 bicis, 4 patinetes, "Docks libres 2" y el semáforo NORMAL

Escenario: CA2 Filtros Tipo, Estación, Batería ≥ y Solo disponibles   # Cubre R5 de E1
  Dado la pantalla de estaciones abierta con los datos semilla
  Cuando u1 elige Tipo = PATINETE y Batería ≥ 20
  Entonces la lista muestra P-001 a P-017

Escenario: CA3 Batería baja visible y no reservable   # Cubre R6 de E1
  Dado la pantalla de estaciones abierta con los datos semilla
  Cuando u1 filtra por Estación = CPI y Tipo = PATINETE
  Entonces P-018 se muestra con "batería baja" y no ofrece acción de reservar

Escenario: CA4 Selector de usuario de demo   # Cubre E0 (usuario de demo)
  Dado la pantalla de estaciones abierta con u1 seleccionado
  Cuando u1 cambia el selector a Marc Soler (u2)
  Entonces las peticiones posteriores a la API llevan la cabecera X-Usuario-Id = u2

Escenario: CA5 Accesibilidad mínima de los filtros   # Requisito no funcional de E0
  Dado la pantalla de estaciones abierta
  Cuando u1 inspecciona los controles de filtro
  Entonces cada control tiene su label asociado
```

### Reglas de la épica que cubre
- E1 R1 a R7 (presentación)

### Prioridad / Estimación / Dependencias
- Prioridad: media · Estimación: M · Dependencias: US-1 a US-7 y US-9 (consume sus endpoints; lee `docs/trabajo/contrato-E1.md`). El botón de reservar es de E2.

---

## [US-9] Excluir de la búsqueda lo no visible (EN_USO y estación inactiva)

Parte de la épica E1 · fichero: docs/epicas/E1.md

### Historia
Como **USUARIO** quiero **que la búsqueda de vehículos no devuelva vehículos en uso ni de estaciones inactivas** para **ver solo lo que puedo encontrar físicamente**.

### Criterios de aceptación
```gherkin
Escenario: CA1 Los vehículos EN_USO no aparecen   # Cubre R1 y R5 de E1
  Dado los datos semilla y B-001 pasa a EN_USO con estacionId = null
  Cuando u1 hace GET /vehiculos
  Entonces recibe 79 vehículos y B-001 no aparece

Escenario: CA2 Los vehículos EN_USO no aparecen con soloDisponibles=false   # Cubre R5 de E1
  Dado los datos semilla y B-001 pasa a EN_USO con estacionId = null
  Cuando u1 hace GET /vehiculos?tipo=BICI&soloDisponibles=false
  Entonces recibe 59 bicis y B-001 no aparece

Escenario: CA3 Filtrar por una estación inactiva   # Cubre R1 de E1
  Dado los datos semilla (ST-09 con activa = false)
  Cuando u1 hace GET /vehiculos?estacionId=ST-09
  Entonces recibe 404 con code "NO_ENCONTRADO"

Escenario: CA4 Dos fallos a la vez: estación inactiva y bateriaMin inválido   # Cubre R1 y R5 de E1
  Dado los datos semilla (ST-09 con activa = false)
  Cuando u1 hace GET /vehiculos?estacionId=ST-09&bateriaMin=101
  Entonces recibe 422 con code "VALIDACION" (D11: la forma se valida antes que la existencia)
```

### Reglas de la épica que cubre
- E1 R1, E1 R5

### Prioridad / Estimación / Dependencias
- Prioridad: alta · Estimación: S · Dependencias: US-5 y US-6.

---

## Preguntas abiertas

Ninguna (P1 a P11 resueltas en G1: D1 a D12).

## Trazabilidad

| Regla de E1 | Historia | Criterios |
|---|---|---|
| R1 (solo activas; vehículos de inactiva ocultos) | US-1, US-4, US-5, US-8, US-9 | US-1 CA1, CA2; US-4 CA4, CA5; US-5 CA6; US-8 CA1; US-9 CA1, CA3, CA4 |
| R2 (docksLibres) | US-2, US-4, US-8 | US-2 CA1 a CA5; US-4 CA1, CA2; US-8 CA1 |
| R3 (bicis/patinetes disponibles) | US-2, US-4, US-8 | US-2 CA1 a CA5; US-4 CA1; US-8 CA1 |
| R4 (semáforo, LLENA prevalece) | US-3, US-8 | US-3 CA1 a CA5 (CA5 doble condición); US-8 CA1 |
| R5 (filtros Y, bateriaMin solo patinetes) | US-5, US-6, US-8, US-9 | US-5 CA1 a CA5; US-6 CA1 a CA6; US-8 CA2; US-9 CA1, CA2, CA4 |
| R6 (batería < 20 % no reservable) | US-7, US-8 | US-7 CA1 a CA4; US-8 CA3 |
| R7 (orden por nombre / id) | US-1, US-4, US-5 | US-1 CA3; US-4 CA3; US-5 CA1 |

Ejemplos de la épica: Lista (US-2 CA1, US-1 CA1), Avería (US-2 CA2, US-4 CA1), Filtro (US-6 CA1), Batería baja (US-7 CA1), Bicis y batería (US-6 CA3), Inactiva (US-4 CA4).

Reglas sin cubrir: ninguna.
