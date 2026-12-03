# Design

## Context

En `main` está la pantalla con el rediseño Gestalt (tarjetas, chips con texto, barras `progressbar`, ficha superpuesta con «Cerrar», sesión de demo). Los tests `apps/web/test/App.test.tsx` (9) y `Rediseno.test.tsx` (5) fijan labels, regiones y textos; no se editan.

## Goals / Non-Goals

**Goals:** que en 3 segundos se entienda qué hace la app y cómo usarla; estructura guiada por pasos plegables; acabado de producto.

**Non-Goals:** nuevas llamadas a la API, router, librerías.

## Decisions

- **Pasos** como componente `Paso` (número, título, resumen de lo elegido, botón `aria-expanded` + `aria-controls`). Plegado = el contenido no se renderiza (o `hidden`), así las tecnologías de apoyo lo ignoran. Pasos 1 y 2 abiertos al cargar; el paso 3 se abre al elegir vehículo (la ficha sigue siendo la región «Ficha del vehículo» con «Cerrar»).
- **Portada**: titular + subtítulo + tres cifras (suma de `bicisDisponibles`, `patinetesDisponibles` y número de estaciones del listado). Ley de Gestalt de **punto focal** y **Prägnanz**: un mensaje, tres números.
- **Continuidad**: los pasos se conectan con una línea vertical numerada (1 → 2 → 3); el resumen de cada cabecera («CPI · 6 vehículos») mantiene el contexto al plegar.
- **«Ver vehículos»** en cada tarjeta: fija `estacionId`, abre el paso 2 y hace scroll suave a él.
- Mantener toda la base Gestalt existente (tokens de color, escala de espacios, contraste AA, móvil primero). Skill `frontend-design` para el acabado.

## Risks / Trade-offs

- Plegar el paso 1 o 2 por defecto rompería los tests actuales: por eso se cargan desplegados.
- Plazo 17:30: alcance acotado a estas tres piezas.
