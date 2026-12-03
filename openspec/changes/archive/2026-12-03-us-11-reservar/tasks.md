# Tasks

## 1. Dominio de reservas

- [x] 1.1 Crear el módulo de dominio con la lista ordenada de validadores de reservar (solo R2 por ahora, ampliable) y verificar con un test unitario que `VEHICULO_NO_DISPONIBLE` sale para RESERVADO, EN_USO y AVERIADO
- [x] 1.2 Implementar la creación de la reserva en una transacción (insertar reserva ACTIVA, vehículo a RESERVADO, `expiraEn` = `creadaEn` + 10 min) y verificar con un test de dominio sobre el reloj de tests (09:10 → 09:20)

## 2. Endpoint

- [x] 2.1 Añadir `POST /api/vehiculos/:id/reservar` en `routes/prestamos.ts`, montarlo en `routes/index.ts` y verificar que los tests CA1, CA2 y CA3 de US-11 pasan
- [x] 2.2 Responder 422 `VALIDACION` si falta `X-Usuario-Id` y verificar con un test de API

## 3. Cierre

- [x] 3.1 Ejecutar `npm run build` y `npm test` y comprobar que todo pasa
- [x] 3.2 Escribir `docs/trabajo/contrato-us-11-reservar.md` con la ruta, el cuerpo de respuesta y los errores, y comprobar que existe

## Workflow follow-up

- Revisión independiente, G3 y archivado del change tras la aceptación.
