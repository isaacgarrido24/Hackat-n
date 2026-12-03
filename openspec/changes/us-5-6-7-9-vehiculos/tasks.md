# Tasks

Los tests (US-5 CA1–CA6, US-6 CA1–CA6, US-7 CA1–CA4, US-9 CA1–CA4) los escribe el probador antes; el implementador no los edita.

## 1. Ruta de vehículos

- [ ] 1.1 Crear `routes/vehiculos.ts` con `GET /vehiculos`, esquema zod de filtros (422) y comprobación de `estacionId` existente y activa (404), en ese orden.
- [ ] 1.2 Consulta parametrizada de vehículos presentes en estaciones activas con los filtros combinados con Y, ordenada por id.
- [ ] 1.3 Añadir `reservable` y `bateriaBaja` con la forma pública compartida del vehículo.
- [ ] 1.4 Montar el router en `routes/index.ts` (una línea).

## 2. Verificación

- [ ] 2.1 `npm test`: pasan los tests nuevos y siguen pasando los anteriores.
