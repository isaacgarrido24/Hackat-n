# Tasks

## 1. Mantenimiento

- [x] 1.1 Crear `caducarReservas` y verificar con tests unitarios 09:21 caduca, 09:15 no, 09:20:00 exactas caduca, el vehículo vuelve a `DISPONIBLE` solo si estaba `RESERVADO`, y una segunda ejecución no repite
- [x] 1.2 Ampliar el handler de mantenimiento con `caducadas` y verificar que `marcados` no cambia (tests de US-24 en verde)

## 2. Desbloqueo

- [x] 2.1 Crear el validador R6 `reservaNoCaducada` y verificar con tests unitarios reserva `CADUCADA`, `ACTIVA` vencida, vigente a 09:19:59 y sin reserva previa
- [x] 2.2 Insertarlo en último lugar en `validadoresDesbloquear` con `ultimaReserva` en el contexto y verificar con tests de API los criterios CA1 a CA6 de US-18

## 3. Cierre

- [x] 3.1 Ejecutar `npm run build` y `npm test` y comprobar que toda la suite sigue en verde
- [x] 3.2 Escribir `docs/trabajo/contrato-us-18-caducar-reservas.md` y comprobar que existe

## Workflow follow-up

- Revisión independiente, G3 y archivado del change tras la aceptación.
