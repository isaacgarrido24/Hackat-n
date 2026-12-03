# Tasks

## 1. Tests de orden

- [x] 1.1 Verificar con un test de API que fuera de horario con B-060 averiado da `FUERA_DE_SERVICIO` (R1 antes que R2)
- [x] 1.2 Verificar con un test de API que reservar B-060 averiado con un préstamo activo da `VEHICULO_NO_DISPONIBLE` (R2 antes que R4)
- [x] 1.3 Verificar con un test de API que desbloquear P-018 con préstamo activo y batería 19 % da `PRESTAMO_ACTIVO` (R4 antes que R5)
- [x] 1.4 Verificar con un test de API que un usuario bloqueado con batería baja recibe `USUARIO_BLOQUEADO` (R3 antes que R5)
- [x] 1.5 Verificar con tests de API que una reserva caducada con préstamo activo da `PRESTAMO_ACTIVO` (R4 antes que R6) y fuera de horario da `FUERA_DE_SERVICIO` (R1 antes que R6)

## 2. Cierre

- [x] 2.1 Ejecutar `npm run build; echo EXIT=$?` y `npm test`, comprobar EXIT=0 revisando todo el log y la suite en verde
- [x] 2.2 Escribir `docs/trabajo/contrato-us-19-orden-errores.md` con el orden R1 a R6 y comprobar que existe

## Workflow follow-up

- Revisión independiente, G3 y archivado del change tras la aceptación.
