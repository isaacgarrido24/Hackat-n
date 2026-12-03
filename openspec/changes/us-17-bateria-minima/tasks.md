# Tasks

## 1. Validador de batería

- [ ] 1.1 Crear el validador `bateriaSuficiente` y verificar con un test unitario los casos patinete a 19, 20 y 100 %, patinete con batería nula y bici con batería nula
- [ ] 1.2 Verificar con un test unitario que el message incluye el porcentaje actual y el mínimo

## 2. Integración

- [ ] 2.1 Insertar el validador después de R2 en `validadoresReservar` y `validadoresDesbloquear`, y verificar que los tests CA1 a CA4 de US-17 pasan
- [ ] 2.2 Verificar con un test que un patinete reservado por otro con batería baja da `VEHICULO_NO_DISPONIBLE` (R2 antes que R5), también al reservar

## 3. Cierre

- [ ] 3.1 Ejecutar `npm run build` y `npm test` y comprobar que los tests de US-11 a US-13 siguen en verde
- [ ] 3.2 Escribir `docs/trabajo/contrato-us-17-bateria-minima.md` con el nuevo 409 y comprobar que existe

## Workflow follow-up

- Revisión independiente, G3 y archivado del change tras la aceptación.
