# Proposal

## Why

En la revisión de una persona del rediseño Gestalt: «ha mejorado bastante», pero pide que la pantalla esté mucho mejor estructurada, con secciones desplegables, y que se entienda de un vistazo para qué sirve la aplicación y cómo usarla. Objetivo: una experiencia de producto profesional, guiada por pasos.

## What Changes

- **Portada de propósito**: bajo la cabecera, un titular y una frase que explican la app («Coge una bici o un patinete del campus en tres pasos») y un resumen en cifras de la flota disponible ahora (bicis, patinetes y estaciones activas).
- **Flujo en tres pasos plegables**: «1 · Elige estación» (tarjetas de estación), «2 · Elige vehículo» (filtros + lista) y «3 · Reserva o desbloquea» (ficha). Cada paso tiene una cabecera con número, título y resumen de lo elegido, y se puede plegar y desplegar.
- **Del paso 1 al 2 con un clic**: al pulsar una tarjeta de estación se fija el filtro Estación y se abre el paso 2.
- Pulido visual sobre la base Gestalt (ya en `main`): jerarquía tipográfica, microinteracciones discretas y estados vacíos con indicación de qué hacer.
- **Sin cambios de API ni de comportamiento existente**: los 14 tests actuales de la web siguen en verde sin editarse.

## Capabilities

### New Capabilities

### Modified Capabilities
- `interfaz-flota`: se añaden la portada de propósito, el flujo por pasos plegables y la selección de estación desde la tarjeta.

## Impact

- `apps/web/src/` (componentes y `styles.css`). Sin dependencias nuevas. Sin cambios en la API ni en los tests existentes.
