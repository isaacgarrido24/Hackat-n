# Design

## Context

`apps/web` es React 19 + Vite con proxy `/api` → 3001 y solo renderiza un `<h1>`. Contratos de la API: `docs/trabajo/contrato-us-2-3-4-estaciones.md`, `docs/trabajo/contrato-us-5-6-7-9-vehiculos.md`, `docs/trabajo/contrato-us-11-reservar.md`, `docs/trabajo/contrato-us-12-desbloquear.md` y siguientes (US-13 a US-17). Códigos de E2 en `docs/epicas/E2.md` (R1–R6). No hay endpoint de usuarios: los cinco usuarios de demo son fijos (E0, `.claude/memory/glosario.md`).

## Goals / Non-Goals

**Goals:**
- Una pantalla funcional y accesible para la demo, probada con tests de componente por criterio.

**Non-Goals:**
- Router de URLs, estado global, librerías de UI o CSS, devolver (US-26).

## Decisions

- **Cliente de API** `src/api.ts`: `fetch` con la cabecera `X-Usuario-Id` tomada del usuario actual; si la respuesta no es 2xx, lanza un error con `{ code, message }`.
- **Mensajes** `src/mensajes.ts`: mapa `code → texto en castellano` para `FUERA_DE_SERVICIO`, `VEHICULO_NO_DISPONIBLE`, `USUARIO_BLOQUEADO`, `PRESTAMO_ACTIVO`, `BATERIA_INSUFICIENTE`, `RESERVA_CADUCADA`, `VALIDACION` y `NO_ENCONTRADO`; si falta, se usa el `message` de la API.
- **Componentes**: `App` (selector de usuario + secciones), `Estaciones`, `FiltrosVehiculos` + lista, `FichaVehiculo`. Estado con `useState`/`useEffect`; la ficha usa el vehículo de la lista (no hay `GET /vehiculos/:id`).
- **Lista sin reservar, ficha con ambos botones siempre**: la lista no ofrece acciones (US-8 CA3); en la ficha la API decide y la pantalla explica el error (US-25 CA2 pulsa «Desbloquear» sobre P-018).
- **Tests**: Vitest con `environment: 'jsdom'` en `apps/web`, Testing Library y `fetch` simulado con respuestas de la semilla tomadas de los contratos. Nombres `[US-8] CAn …` y `[US-25] CAn …`.
- Estilo: CSS mínimo propio en un fichero, contraste suficiente, semáforo con texto (no solo color).

## Risks / Trade-offs

- Dependencias de desarrollo nuevas (Testing Library, jsdom): necesarias para probar componentes; solo afectan a `apps/web` y al lock.
- Los tests simulan la API: no prueban la integración real; se mitiga con los contratos y una comprobación manual en `npm run dev`.
