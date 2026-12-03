# Tasks

## 1. Docks libres

- [x] 1.1 Crear `docksLibres` y verificar con tests unitarios que no cuenta los `EN_USO`, que sí cuenta `DISPONIBLE`, `RESERVADO` y `AVERIADO`, y que ST-07 con 6 vehículos tiene 6 libres

## 2. Validadores

- [x] 2.1 Crear `soloTitular` y verificar con un test unitario que el titular pasa y otro usuario da `NO_ES_TITULAR`
- [x] 2.2 Crear `estacionOperativa` y verificar con tests unitarios la estación activa, inactiva e inexistente (`ESTACION_NO_OPERATIVA` en las dos últimas)
- [x] 2.3 Crear `estacionConDock` y verificar con tests unitarios 0 docks (`ESTACION_LLENA`) y 1 dock (pasa)
- [x] 2.4 Insertar los tres en `validadoresDevolver` en el orden R7, R8, R9 y ampliar el contexto de `devolverVehiculo`

## 3. API

- [x] 3.1 Verificar con tests de API los criterios CA1 a CA8 de US-21, incluidas las tres combinaciones de orden
- [x] 3.2 Verificar que no cambian ni el préstamo ni el vehículo cuando se rechaza la devolución

## 4. Cierre

- [x] 4.1 Ejecutar `npm run build` y `npm test` y comprobar que toda la suite, incluidos los tests de US-20, sigue en verde
- [x] 4.2 Escribir `docs/trabajo/contrato-us-21-validar-devolucion.md` con los tres 409 nuevos y el orden de validación, y comprobar que existe

## Workflow follow-up

- Revisión independiente, G3 y archivado del change tras la aceptación.
