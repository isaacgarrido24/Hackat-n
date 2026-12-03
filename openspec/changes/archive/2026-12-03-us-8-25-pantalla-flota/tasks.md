# Tasks

Los tests (US-8 CA1–CA5, US-25 CA1–CA4) los escribe el probador antes, incluida la configuración de Vitest con jsdom y las dependencias de test; el implementador no los edita.

## 1. Base

- [x] 1.1 Cliente de API con `X-Usuario-Id` y errores `{ code, message }`; mapa de mensajes en castellano.
- [x] 1.2 `App` con selector de usuario de demo (u1–u5, u1 por defecto).

## 2. Pantalla

- [x] 2.1 Listado de estaciones con cifras, «Docks libres N» y semáforo.
- [x] 2.2 Filtros Tipo, Estación, Batería ≥ y Solo disponibles con labels; lista de vehículos con «batería baja», sin acciones.
- [x] 2.3 Ficha del vehículo con «Reservar 10 min» y «Desbloquear», resultado y avisos de error en castellano; refresco tras éxito.
- [x] 2.4 CSS mínimo legible y responsive.

## 3. Verificación

- [x] 3.1 `npm test` y `npm run build` en verde; comprobación manual con `npm run dev`.
