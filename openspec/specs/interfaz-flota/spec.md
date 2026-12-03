# interfaz-flota Specification

## Purpose

Define la pantalla web de BiciCampus para consultar estaciones y vehículos con filtros, elegir el usuario de demo y reservar o desbloquear un vehículo con avisos de error en castellano. Cubre US-8 (E1) y US-25 (E2).

## Requirements

### Requirement: Listado de estaciones
La pantalla SHALL mostrar las estaciones que devuelve `GET /api/estaciones`, en el orden recibido, con nombre, bicis disponibles, patinetes disponibles, el texto «Docks libres N» y el semáforo.

#### Scenario: US-8 CA1 Listado con cifras y semáforo
- **WHEN** u1 abre la pantalla con los datos semilla
- **THEN** ve 8 estaciones ordenadas por nombre y la fila de Ágora muestra 10 bicis, 4 patinetes, «Docks libres 2» y el semáforo NORMAL

### Requirement: Filtros de vehículos
La pantalla SHALL ofrecer los filtros Tipo (Todos, BICI, PATINETE), Estación (Todas o una estación del listado), Batería ≥ (0–100) y Solo disponibles, y SHALL mostrar los vehículos que devuelve `GET /api/vehiculos` con los filtros elegidos como parámetros. Cada control SHALL tener un `<label>` asociado.

#### Scenario: US-8 CA2 Filtros Tipo y Batería ≥
- **WHEN** u1 elige Tipo = PATINETE y Batería ≥ 20
- **THEN** la lista muestra P-001 a P-017

#### Scenario: US-8 CA5 Accesibilidad mínima de los filtros
- **WHEN** u1 inspecciona los controles de filtro
- **THEN** cada control tiene su label asociado

### Requirement: Batería baja en la lista
Cada vehículo de la lista SHALL mostrar id, tipo, estado y batería; los que tienen `bateriaBaja = true` SHALL mostrar «batería baja». La lista SHALL NOT ofrecer acciones de reserva.

#### Scenario: US-8 CA3 Batería baja visible y no reservable
- **WHEN** u1 filtra por Estación = CPI y Tipo = PATINETE
- **THEN** P-018 se muestra con «batería baja» y la lista no ofrece acción de reservar

### Requirement: Selector de usuario de demo
La cabecera SHALL tener un selector con los usuarios de demo u1–u5 por nombre (u1 por defecto), y todas las peticiones a la API SHALL llevar la cabecera `X-Usuario-Id` del usuario seleccionado (D9).

#### Scenario: US-8 CA4 Selector de usuario de demo
- **WHEN** u1 cambia el selector a Marc Soler (u2)
- **THEN** las peticiones posteriores a la API llevan `X-Usuario-Id = u2`

### Requirement: Ficha del vehículo con acciones
Al elegir un vehículo de la lista, la pantalla SHALL mostrar su ficha con el estado y los botones «Reservar 10 min» y «Desbloquear», que llaman a `POST /api/vehiculos/:id/reservar` y `POST /api/vehiculos/:id/desbloquear`. Si la API responde con éxito, SHALL mostrar el resultado (reserva hasta HH:MM o préstamo con su código) y refrescar listado y vehículos. Si responde `{ code, message }`, SHALL mostrar un aviso en castellano asociado a `code` (los códigos de E2 R1–R6); para un `code` desconocido, SHALL mostrar el `message` de la API.

#### Scenario: US-25 CA1 Botones sobre vehículo disponible
- **WHEN** P-004 está DISPONIBLE con batería 88 % y u1 abre su ficha
- **THEN** se muestra «DISPONIBLE» con los botones «Reservar 10 min» y «Desbloquear»

#### Scenario: US-25 CA2 Mensaje de error de batería
- **WHEN** u1 pulsa «Desbloquear» en P-018 (batería 19 %) y la API responde `BATERIA_INSUFICIENTE`
- **THEN** la pantalla muestra el aviso en castellano asociado a `BATERIA_INSUFICIENTE`

#### Scenario: US-25 CA3 Mensaje de error de horario
- **WHEN** a las 22:05 u1 pulsa «Reservar 10 min» y la API responde `FUERA_DE_SERVICIO`
- **THEN** la pantalla muestra el aviso en castellano asociado a `FUERA_DE_SERVICIO`

#### Scenario: US-25 CA4 Mensaje de reserva caducada
- **WHEN** la reserva de u1 caducó, u1 pulsa «Desbloquear» y la API responde `RESERVA_CADUCADA`
- **THEN** la pantalla muestra el aviso en castellano asociado a `RESERVA_CADUCADA`
