# Tasks

> Los tests, incluidos los unitarios del validador, los escribe el probador antes del código. El implementador solo escribe código de producción (el hook guardia le impide escribir tests).

## 1. Dominio

- [x] 1.1 Crear `domain/actividad.ts` con el cálculo de la actividad del usuario (préstamo en curso y reserva activa), y verificar con los tests del probador contra una base de datos en memoria
- [x] 1.2 Crear el validador `sinPrestamoActivo` con el campo opcional `actividad` en los contextos, y verificar con los tests unitarios del probador (préstamo en curso, reserva de otro vehículo, reserva del mismo vehículo, sin actividad y contexto sin el campo)

## 2. Integración

- [x] 2.1 Calcular la actividad en `reservarVehiculo` y `desbloquearVehiculo` e insertar el validador después de R2 y antes de R5, y verificar que los tests CA1 a CA5 de US-16 pasan
- [x] 2.2 Verificar que los tests de orden pasan: R2 antes que R4 y R4 antes que R5, al reservar y al desbloquear

## 3. Cierre

- [x] 3.1 Ejecutar `npm run build` y `npm test` y comprobar que los tests de US-11 a US-17 siguen en verde
- [x] 3.2 Escribir `docs/trabajo/contrato-us-16-un-prestamo-activo.md` con el nuevo 409 y comprobar que existe

## Workflow follow-up

- Revisión independiente, G3 y archivado del change tras la aceptación.
