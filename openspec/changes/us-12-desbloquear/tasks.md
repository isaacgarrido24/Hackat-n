# Tasks

## 1. Dominio de desbloqueo

- [x] 1.1 Crear el validador R2 de desbloqueo y la lista ordenada `validadoresDesbloquear`, y verificar con un test unitario los casos DISPONIBLE, RESERVADO propio, RESERVADO ajeno, EN_USO y AVERIADO
- [x] 1.2 Implementar la generación del código `BC-XXXX` con reintento ante colisión y verificar con un test que cumple el formato y que no repite uno existente (`BC-7K3Q`)
- [x] 1.3 Implementar `desbloquearVehiculo` en una transacción (préstamo `EN_CURSO`, vehículo `EN_USO`, reserva `CONSUMIDA`) y verificar con un test de dominio sobre el reloj de tests

## 2. Endpoint

- [x] 2.1 Añadir `POST /api/vehiculos/:id/desbloquear` a `routes/prestamos.ts` y verificar que los tests CA1 a CA5 de US-12 pasan
- [x] 2.2 Responder 422 `VALIDACION` si falta `X-Usuario-Id` y verificar con un test de API

## 3. Cierre

- [x] 3.1 Ejecutar `npm run build` y `npm test` y comprobar que todo pasa
- [x] 3.2 Escribir `docs/trabajo/contrato-us-12-desbloquear.md` con la ruta, el cuerpo de respuesta y los errores, y comprobar que existe

## Workflow follow-up

- Revisión independiente, G3 y archivado del change tras la aceptación.
