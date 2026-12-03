## MODIFIED Requirements

### Requirement: Selector de usuario de demo
La cabecera SHALL mostrar la sesión del usuario actual con su nombre (por ejemplo «Hola, Laia») y un control discreto, identificado como demo, para cambiar de usuario entre u1–u5 (u1 por defecto). El control SHALL tener la etiqueta accesible «Usuario» y la lista de usuarios SHALL NOT mostrarse fuera de ese control. Todas las peticiones a la API SHALL llevar la cabecera `X-Usuario-Id` del usuario seleccionado (E0, D9).

#### Scenario: US-8 CA4 Selector de usuario de demo
- **WHEN** u1 cambia el selector a Marc Soler (u2)
- **THEN** las peticiones posteriores a la API llevan `X-Usuario-Id = u2`

#### Scenario: Saludo de la sesión
- **WHEN** la pantalla se abre con u1
- **THEN** la cabecera muestra el nombre de Laia y no muestra los nombres de los demás usuarios fuera del control de demo

## ADDED Requirements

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
