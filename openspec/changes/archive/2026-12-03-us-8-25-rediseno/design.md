# Design

## Context

La pantalla actual (`apps/web/src`, change `us-8-25-pantalla-flota`) funciona y pasa sus 9 tests, pero es una sucesión de bloques de texto con un `<select>` de usuarios a la vista. Los tests fijan labels («Usuario», «Tipo», «Estación», «Batería ≥», «Solo disponibles»), regiones («Estaciones», «Vehículos», «Ficha del vehículo»), un `<li>` por estación y por vehículo, botones con el id del vehículo y los textos «Docks libres N», «Reservar 10 min», «Desbloquear» y «batería baja»; esos contratos no cambian.

## Goals / Non-Goals

**Goals:** una interfaz que se lea de un vistazo, con jerarquía clara y coherencia visual, justificada con las leyes de la Gestalt.

**Non-Goals:** nuevas funciones, router, librerías de UI o CSS, modo oscuro.

## Decisions: leyes de la Gestalt aplicadas

| Ley | Dónde se aplica | Cómo |
|---|---|---|
| **Proximidad** | Datos de una estación o vehículo | Poco espacio dentro de la tarjeta (8 px) y mucho entre tarjetas (16–24 px): se leen como unidades. |
| **Región común** | Tarjetas, barra de filtros, ficha | Cada grupo tiene fondo y borde propios; los cuatro filtros comparten una sola barra. |
| **Semejanza** | Semáforo, batería, botones | Mismo color = mismo significado en toda la pantalla (verde NORMAL/OK, ámbar VACIA/aviso, rojo LLENA/batería baja); todas las tarjetas de estación iguales entre sí, distintas de las de vehículo. |
| **Figura-fondo** | Ficha del vehículo | Panel elevado (sombra y superposición atenuada en móvil) que se separa del fondo; se cierra para volver al listado. |
| **Punto focal** | Acción principal y título | Nombre de la estación con más peso tipográfico; «Desbloquear» como botón primario y «Reservar 10 min» como secundario. |
| **Continuidad** | Flujo de la pantalla | Orden de lectura vertical: sesión → estaciones → filtros → vehículos → ficha; rejilla alineada. |
| **Cierre** | Barras de ocupación y batería | Barra con contorno completo que el ojo lee como un todo: «lleno hasta aquí». |
| **Simplicidad (Prägnanz)** | Toda la pantalla | Una tipografía del sistema, una escala de espacios (4/8/16/24), 3 colores de estado más neutros; nada decorativo. |
| **Destino común** | Cambios tras una acción | Tras reservar o desbloquear, la tarjeta del vehículo y su estación se actualizan a la vez (mismo resaltado breve). |

- **Sesión de demo**: cabecera con «Hola, {nombre}» y, a la derecha, un `<select>` pequeño con label «Usuario» y la marca «demo»; las opciones solo se ven al abrirlo.
- **Implementación**: CSS propio con variables (`--color-ok`, `--color-aviso`, `--color-alerta`, escala de espacios), rejilla CSS (`auto-fill, minmax(260px, 1fr)`), móvil primero; iconos como emoji con `aria-hidden` y texto al lado.
- Se usa la skill `frontend-design` para la dirección visual, dentro de estas reglas.

## Risks / Trade-offs

- Riesgo de romper los tests al reestructurar el HTML: se mantienen labels, roles, `<li>` y textos; los 9 tests deben pasar sin editarse.
- Plazo: si no llega a `main` antes de las 17:30, queda como siguiente iteración; la versión funcional ya está entregada.
