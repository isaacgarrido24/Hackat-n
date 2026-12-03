## ADDED Requirements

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
