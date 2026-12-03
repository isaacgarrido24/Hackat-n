# Tasks

## 1. Tests de R2

- [x] 1.1 Verificar con un test de API que desbloquear B-060 `AVERIADO` da 409 `VEHICULO_NO_DISPONIBLE` y no crea préstamo
- [x] 1.2 Verificar con un test de API que reservar B-001 `EN_USO` por u1, siendo u2 quien reserva, da 409 `VEHICULO_NO_DISPONIBLE` y no crea reserva
- [x] 1.3 Verificar con un test de API que desbloquear P-002 reservado por u1 con reserva `ACTIVA` da 201
- [x] 1.4 Verificar con un test de API que reservar P-002 ya reservado por u1 da 409 `VEHICULO_NO_DISPONIBLE`

## 2. Cierre

- [x] 2.1 Ejecutar `npm run build` y `npm test` y comprobar que toda la suite sigue en verde
- [x] 2.2 Escribir `docs/trabajo/contrato-us-14-no-disponibles.md` con los casos de 409 de R2 y comprobar que existe

## Workflow follow-up

- Revisión independiente, G3 y archivado del change tras la aceptación.
