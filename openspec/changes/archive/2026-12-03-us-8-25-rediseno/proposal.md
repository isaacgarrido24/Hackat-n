# Proposal

## Why

En G3 de US-8/US-25 una persona no aceptó la interfaz: parece un panel de administración (lista de usuarios a la vista, bloques de texto sin jerarquía) y no la app de un usuario del campus. El cambio vuelve a la spec, no al código: se rediseña la presentación aplicando las leyes de la Gestalt, sin tocar el comportamiento ya probado.

## What Changes

- **Enfoque de sesión**: la cabecera saluda al usuario actual («Hola, Laia») y el cambio de usuario pasa a un control discreto marcado como demo. El selector se mantiene porque E0 lo exige (sin login) y D9 lo fija; deja de presentarse como una lista de personas.
- **Presentación guiada por la Gestalt** (ver design.md): tarjetas de estación y de vehículo, semáforo como chip de color con texto, ocupación de docks y batería como barras, filtros agrupados en una barra, ficha del vehículo como panel diferenciado del fondo.
- Responsive (móvil primero), contraste AA, estados de carga y vacío.
- **Sin cambios de comportamiento**: mismos endpoints, filtros, textos y labels que fijan los 9 tests de `us-8-25-pantalla-flota`, que deben seguir en verde sin editarse.

## Capabilities

### New Capabilities

### Modified Capabilities
- `interfaz-flota`: el selector de usuario se presenta como sesión de demo; se añaden requisitos de presentación visual.

## Impact

- `apps/web/src/` (componentes y `styles.css`). Sin dependencias nuevas de UI ni de CSS. Sin cambios en la API ni en los tests.
- Depende de `us-8-25-pantalla-flota` (se archiva antes).
