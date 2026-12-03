# Tasks

Los tests (US-2 CA1–CA5, US-3 CA1–CA5, US-4 CA1–CA5) los escribe el probador antes; el implementador no los edita.

## 1. Dominio

- [ ] 1.1 Disponibilidad (R2, R3) y semáforo (R4) como funciones puras; estados presentes junto a `vehiculo-estados.ts`.
- [ ] 1.2 Forma pública del vehículo con `reservable` y `bateriaBaja` (reutilizable por la búsqueda de vehículos).

## 2. Rutas

- [ ] 2.1 `GET /estaciones` añade `bicisDisponibles`, `patinetesDisponibles`, `docksLibres` y `semaforo`.
- [ ] 2.2 `GET /estaciones/:id` con los mismos campos y `vehiculos` presentes ordenados por id; 404 `NO_ENCONTRADO` si no existe o está inactiva.

## 3. Verificación

- [ ] 3.1 `npm test`: pasan los tests nuevos y siguen pasando los anteriores (incluido US-1).
