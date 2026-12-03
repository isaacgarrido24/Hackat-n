# Tasks

## 1. Dominio

- [x] 1.1 Verificar con un test unitario que `marcarExcedidos` marca a las 13:30, no a las 13:00 ni a las 13:10 exactas, para un préstamo iniciado a las 09:10
- [x] 1.2 Verificar con un test unitario que una segunda ejecución no vuelve a marcar y que los préstamos finalizados no se tocan

## 2. API

- [x] 2.1 Crear `POST /api/mantenimiento/ejecutar` y verificar con tests de API los criterios CA1 a CA4 de US-24
- [x] 2.2 Verificar con un test que un USUARIO lo ejecuta sin `ROL_NO_AUTORIZADO` y que el resultado depende solo del reloj inyectado (CA5)
- [x] 2.3 Verificar con un test que la respuesta indica el instante de exceso 13:10 y no 13:30 (CA6)

## 3. Cierre

- [x] 3.1 Ejecutar `npm run build` y `npm test` y comprobar que toda la suite sigue en verde
- [x] 3.2 Escribir `docs/trabajo/contrato-us-24-mantenimiento-excedidos.md` con la ruta, la respuesta y el cálculo del instante de exceso, y comprobar que existe

## Workflow follow-up

- Revisión independiente, G3 y archivado del change tras la aceptación.
