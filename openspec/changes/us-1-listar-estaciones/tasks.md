# Tasks

Los tests (uno por escenario CA1–CA3) los escribe el probador antes; el implementador no los edita.

## 1. Endpoint de estaciones

- [x] 1.1 Crear `apps/api/src/routes/estaciones.ts` con `GET /estaciones`: seleccionar estaciones con `activa = 1`, ordenar por `nombre` con `Intl.Collator('es-ES')` y responder `[{ id, nombre, capacidad }]`.
- [x] 1.2 Montar el router en `apps/api/src/routes/index.ts` (una línea).

## 2. Verificación

- [x] 2.1 Ejecutar `npm test` y comprobar que CA1, CA2 y CA3 pasan y no se rompe ningún test previo.
