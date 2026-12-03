# Tasks

> Todos los tests (de aceptación, unitarios y el cambio en `makeTestApp`) los escribe el probador antes del código. El implementador solo escribe código de producción (el hook guardia le impide escribir tests).

## 1. Puerto de bloqueos

- [ ] 1.1 Crear `domain/bloqueo.ts` con la interfaz `BloqueoUsuarios`, la implementación por defecto `sinBloqueos` y el validador `usuarioNoBloqueado` con el campo opcional `bloqueado` en los contextos, y verificar con los tests unitarios del probador
- [ ] 1.2 Añadir `bloqueos` opcional a `createApp` y a `Deps`, y verificar que la aplicación arranca y los tests existentes pasan sin pasarlo

## 2. Integración

- [ ] 2.1 Consultar el puerto en `reservarVehiculo` y `desbloquearVehiculo` antes de `runRules` e insertar el validador después de R2 y antes de R4, y verificar que los tests CA1 a CA3 de US-15 pasan
- [ ] 2.2 Verificar que los tests de orden pasan: R2 antes que R3, R3 antes que R4 y R3 antes que R5, al reservar y al desbloquear

## 3. Cierre

- [ ] 3.1 Ejecutar `npm run build` y `npm test` y comprobar que los tests de US-11 a US-17 siguen en verde
- [ ] 3.2 Escribir `docs/trabajo/contrato-us-15-usuario-bloqueado.md` con el nuevo 409 y la interfaz del puerto para E3, y comprobar que existe

## Workflow follow-up

- Revisión independiente, G3 y archivado del change tras la aceptación.
- Avisar a PC1 del cambio retrocompatible de `createApp` y a PC3 de cómo conectar su implementación.
