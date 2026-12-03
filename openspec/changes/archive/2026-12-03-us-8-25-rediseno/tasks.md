# Tasks

Tests nuevos (saludo de la sesión, tarjeta de estación, barra de batería baja, abrir/cerrar ficha, lista vacía) los escribe el probador; los 9 tests de `us-8-25-pantalla-flota` no se editan.

## 1. Estructura

- [x] 1.1 Cabecera de sesión («Hola, {nombre}») con el selector de demo discreto (label «Usuario»).
- [x] 1.2 Tarjetas de estación (título, cifras, chip de semáforo, barra de ocupación) y de vehículo (barra de batería, marca «batería baja»).
- [x] 1.3 Barra de filtros como región común; ficha como panel elevado con botón de cerrar y «Desbloquear» como acción principal.
- [x] 1.4 Estados de carga y de lista vacía en castellano.

## 2. Estilo

- [x] 2.1 `styles.css` con variables de color y espacio, rejilla responsive (360 px en adelante) y contraste AA, según la tabla de Gestalt del design.

## 3. Verificación

- [x] 3.1 `npm test` (los 9 tests previos más los nuevos) y `npm run build` en verde; comprobación visual en `npm run dev`.
