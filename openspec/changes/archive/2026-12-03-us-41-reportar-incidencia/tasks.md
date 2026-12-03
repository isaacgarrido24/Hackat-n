# Tasks

## 1. Dominio

- [x] 1.1 Crear `apps/api/src/domain/incidencias.ts` con `TIPOS_INCIDENCIA` y `gravedadDeTipo` y verificar que el test de la tabla tipo → gravedad (los seis tipos) pasa
- [x] 1.2 Añadir `reportarIncidencia(db, now, vehiculoId, usuarioId, { tipo, descripcion })` con id `IN-NNN`, estado `ABIERTA`, `creadaEn` ISO UTC y `resueltaEn` nulo, y verificar que el test unitario del dominio pasa (incluido el id siguiente a la semilla y el vehículo inexistente lanza `NO_ENCONTRADO`)

## 2. API

- [x] 2.1 Crear `apps/api/src/routes/incidencias.ts` con `POST /vehiculos/:id/incidencias` (zod solo para la forma, 201 en éxito) y montarlo con una línea en `apps/api/src/routes/index.ts`; verificar que los tests de API de CA1 a CA4 de US-41 pasan
- [x] 2.2 Comprobar que sin cabecera `X-Usuario-Id` y con un `tipo` desconocido la respuesta es 422 `VALIDACION` (decisiones Q-3 y Q-4) y verificar que el test correspondiente pasa

## 3. Cierre

- [x] 3.1 Ejecutar `npm run build` y `npm test` y comprobar que toda la suite sigue en verde
- [x] 3.2 Escribir `docs/trabajo/contrato-us-41-reportar-incidencia.md` con ruta, cuerpo, 201, 404 y 422, usando ejemplos que coincidan con la semilla (B-003, B-004, P-018), y comprobar que existe

## Workflow follow-up

- Los tests los escribe el probador antes del código (commit `US-41: tests en rojo`); el implementador no los edita.
- Revisión independiente, puerta G3 y archivado del change tras la aceptación.
