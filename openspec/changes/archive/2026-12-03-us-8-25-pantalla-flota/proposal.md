# Proposal

## Why

US-8 (#13, E1) y US-25 (#30, E2, asignada a PC1): el usuario necesita consultar la flota y reservar o desbloquear un vehículo sin usar la API. Ahora mismo la web solo muestra un título. Ambas historias comparten pantalla (listado → vehículo → acción), por eso van en un solo change.

## What Changes

- Pantalla única en castellano en `apps/web`:
  - Cabecera con el **selector de usuario de demo** (u1–u5); todas las peticiones llevan `X-Usuario-Id` del usuario elegido (D9).
  - **Listado de estaciones** (`GET /api/estaciones`) con bicis, patinetes, «Docks libres N» y semáforo.
  - **Filtros de vehículos** Tipo, Estación, Batería ≥ y Solo disponibles (`GET /api/vehiculos`), cada uno con su `<label>`.
  - **Lista de vehículos**: id, tipo, estado, batería y marca «batería baja»; sin acciones de reserva en la lista (US-8: el botón de reservar es de E2).
  - **Ficha del vehículo** al elegir uno: estado con los botones «Reservar 10 min» y «Desbloquear» (`POST /api/vehiculos/:id/reservar` y `/desbloquear`); si la API responde un error, se muestra un aviso en castellano según su `code`.
- Tests de componentes con Vitest + Testing Library en jsdom, con `fetch` simulado.
- Fuera de alcance: devolver (US-26), pantallas de E4, rutas/URL por pantalla.

## Capabilities

### New Capabilities
- `interfaz-flota`: pantalla web de consulta de la flota y acciones de reserva y desbloqueo.

### Modified Capabilities

## Impact

- `apps/web/src/` (componentes, cliente de API, mensajes de error).
- **Dependencias de desarrollo nuevas en `apps/web`**: `@testing-library/react`, `@testing-library/user-event`, `@testing-library/jest-dom` y `jsdom` (el stack fija Vitest en la web; sin ellas no se puede probar un componente). Actualiza `package-lock.json`.
- Sin cambios en la API.
