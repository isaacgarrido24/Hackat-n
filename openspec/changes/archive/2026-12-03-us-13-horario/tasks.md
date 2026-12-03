# Tasks

## 1. Validador de horario

- [x] 1.1 Crear `domain/horario.ts` con la hora local en Europe/Madrid y el validador `dentroDeServicio`, y verificar con un test unitario los límites 06:59, 07:00, 21:59, 22:00:00 y 22:05
- [x] 1.2 Verificar con un test unitario que respeta el horario de verano (21:30 y 22:30 locales de julio) y de invierno

## 2. Integración

- [x] 2.1 Insertar el validador el primero en `validadoresReservar` y `validadoresDesbloquear`, y verificar que los tests CA1 a CA6 de US-13 pasan
- [x] 2.2 Verificar con un test que fuera de horario gana sobre `VEHICULO_NO_DISPONIBLE` (R1 antes que R2)

## 3. Cierre

- [x] 3.1 Ejecutar `npm run build` y `npm test` y comprobar que los tests de US-11 y US-12 siguen en verde
- [x] 3.2 Escribir `docs/trabajo/contrato-us-13-horario.md` con el nuevo 409 y comprobar que existe

## Workflow follow-up

- Revisión independiente, G3 y archivado del change tras la aceptación.
