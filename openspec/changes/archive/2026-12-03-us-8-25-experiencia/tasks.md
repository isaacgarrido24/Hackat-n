# Tasks

Tests nuevos (resumen de la flota, plegar/desplegar, orden de los pasos, «Ver vehículos») los escribe el probador; los 14 existentes no se editan.

## 1. Estructura

- [x] 1.1 Componente `Paso` plegable con número, título, resumen y `aria-expanded`/`aria-controls`.
- [x] 1.2 Portada de propósito con titular y resumen de la flota.
- [x] 1.3 Reorganizar la pantalla en los tres pasos (1 y 2 abiertos al cargar; 3 al elegir vehículo).
- [x] 1.4 «Ver vehículos» en cada tarjeta de estación: fija el filtro y abre el paso 2.

## 2. Acabado

- [x] 2.1 Estilo de producto sobre los tokens existentes: línea de pasos, jerarquía tipográfica, microinteracciones discretas, estados vacíos con indicación.

## 3. Verificación

- [x] 3.1 `npm test` (14 existentes + nuevos) y `npm run build` en verde.
