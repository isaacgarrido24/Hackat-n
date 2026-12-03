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
La cabecera SHALL mostrar la sesión del usuario actual con su nombre (por ejemplo «Hola, Laia») y un control discreto, identificado como demo, para cambiar de usuario entre u1–u5 (u1 por defecto). El control SHALL tener la etiqueta accesible «Usuario» y la lista de usuarios SHALL NOT mostrarse fuera de ese control. Todas las peticiones a la API SHALL llevar la cabecera `X-Usuario-Id` del usuario seleccionado (E0, D9).

#### Scenario: US-8 CA4 Selector de usuario de demo
- **WHEN** u1 cambia el selector a Marc Soler (u2)
- **THEN** las peticiones posteriores a la API llevan `X-Usuario-Id = u2`

#### Scenario: Saludo de la sesión
- **WHEN** la pantalla se abre con u1
- **THEN** la cabecera muestra el nombre de Laia y no muestra los nombres de los demás usuarios fuera del control de demo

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

### Requirement: Presentación por tarjetas con jerarquía visual
Las estaciones y los vehículos SHALL presentarse como tarjetas: cada tarjeta agrupa todos los datos de un elemento en una región común con fondo y borde propios, separada de las demás por más espacio que el que hay entre sus datos. El nombre de la estación o el id del vehículo SHALL ser el elemento de mayor peso visual de su tarjeta.

#### Scenario: Tarjeta de estación
- **WHEN** u1 abre la pantalla con los datos semilla
- **THEN** la tarjeta de Ágora agrupa nombre, 10 bicis, 4 patinetes, «Docks libres 2» y el semáforo, con el nombre como título

### Requirement: Codificación visual consistente del estado
El semáforo SHALL mostrarse como un chip con color y texto (NORMAL, VACIA, LLENA), y el mismo color SHALL significar lo mismo en toda la pantalla. La ocupación de docks de cada estación y la batería de cada patinete SHALL mostrarse además como una barra proporcional. Ningún estado SHALL comunicarse solo con color.

#### Scenario: Batería baja
- **WHEN** u1 filtra por Estación = CPI y Tipo = PATINETE
- **THEN** P-018 muestra una barra de batería en el color de alerta junto al texto «batería baja»

### Requirement: Ficha como figura sobre el fondo
La ficha del vehículo SHALL mostrarse como un panel diferenciado del resto (elevación o superposición), con las acciones «Reservar 10 min» y «Desbloquear» agrupadas y la acción principal destacada. El panel SHALL poder cerrarse.

#### Scenario: Abrir y cerrar la ficha
- **WHEN** u1 elige P-004 y después cierra la ficha
- **THEN** la ficha aparece destacada sobre el fondo con los dos botones y desaparece al cerrarla

### Requirement: Accesibilidad y adaptación
La pantalla SHALL cumplir contraste AA en textos y controles, SHALL ser usable en un ancho de 360 px (las tarjetas se apilan) y SHALL mostrar estados de carga y de lista vacía en castellano. Los labels, roles y textos que fija `us-8-25-pantalla-flota` SHALL mantenerse.

#### Scenario: Lista vacía
- **WHEN** u1 filtra Tipo = BICI y Batería ≥ 50
- **THEN** la lista de vehículos muestra un mensaje de lista vacía en castellano

### Requirement: Portada de propósito
Bajo la cabecera, la pantalla SHALL mostrar un titular que explique para qué sirve la aplicación (coger una bici o un patinete del campus) y un resumen con el total de bicis disponibles, de patinetes disponibles y de estaciones activas, calculado a partir de `GET /api/estaciones`.

#### Scenario: Resumen de la flota
- **WHEN** u1 abre la pantalla con los datos semilla
- **THEN** ve el titular y el resumen con 59 bicis disponibles, 20 patinetes disponibles y 8 estaciones

### Requirement: Flujo en tres pasos plegables
La pantalla SHALL organizarse en tres secciones en este orden: «Elige estación» (estaciones), «Elige vehículo» (filtros y vehículos) y «Reserva o desbloquea» (ficha del vehículo). Cada sección SHALL tener una cabecera con su número de paso y un botón con `aria-expanded` que la pliega y despliega. Al cargar, los pasos 1 y 2 SHALL estar desplegados. Las regiones «Estaciones», «Vehículos» y «Ficha del vehículo» y sus contenidos actuales SHALL mantenerse dentro de sus pasos.

#### Scenario: Plegar y desplegar un paso
- **WHEN** u1 pulsa la cabecera del paso «Elige estación»
- **THEN** el botón pasa a `aria-expanded="false"` y las tarjetas de estación dejan de mostrarse; al pulsarla otra vez vuelven a mostrarse

#### Scenario: Pasos numerados en orden
- **WHEN** u1 abre la pantalla
- **THEN** ve los pasos «Elige estación», «Elige vehículo» y «Reserva o desbloquea» en ese orden

### Requirement: Elegir estación desde su tarjeta
Cada tarjeta de estación SHALL ofrecer una acción «Ver vehículos» que fija el filtro Estación a esa estación, despliega el paso 2 y muestra sus vehículos.

#### Scenario: De la estación a sus vehículos
- **WHEN** u1 pulsa «Ver vehículos» en la tarjeta de CPI
- **THEN** el filtro Estación queda en CPI y la lista muestra B-051 a B-055 y P-018
