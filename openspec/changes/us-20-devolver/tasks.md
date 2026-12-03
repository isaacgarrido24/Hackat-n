# Tasks

## 1. Dominio

- [ ] 1.1 Crear `devolverVehiculo` y verificar con tests unitarios los minutos redondeados hacia arriba (40 min exactos, 40 min 30 s da 41), el estado final del préstamo y del vehículo, y que a las 22:30 se puede devolver
- [ ] 1.2 Verificar con tests unitarios que un préstamo `FINALIZADO` da `PRESTAMO_YA_FINALIZADO` y no cambia nada, y que uno inexistente da `NO_ENCONTRADO`
- [ ] 1.3 Exportar `validadoresDevolver` vacía y verificar que `devolverVehiculo` la ejecuta con `runRules`

## 2. API

- [ ] 2.1 Crear `POST /api/prestamos/:id/devolver` y verificar con tests de API los criterios CA1 a CA5 de US-20
- [ ] 2.2 Verificar con un test que falta de cabecera `X-Usuario-Id` o de `estacionId` da 422 `VALIDACION`

## 3. Cierre

- [ ] 3.1 Ejecutar `npm run build` y `npm test` y comprobar que toda la suite sigue en verde
- [ ] 3.2 Escribir `docs/trabajo/contrato-us-20-devolver.md` con la ruta, la respuesta y los errores, y comprobar que existe

## Workflow follow-up

- Revisión independiente, G3 y archivado del change tras la aceptación.
