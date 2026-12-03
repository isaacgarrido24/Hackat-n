# Tasks

## 1. Dominio

- [ ] 1.1 Añadir `DESCRIPCION_MIN`, `DESCRIPCION_MAX` y `validarDescripcion(descripcion: unknown)` en `apps/api/src/domain/incidencias.ts` y verificar que el test unitario pasa (ausente, no cadena, solo espacios, 4, 5, 200 y 201 caracteres)
- [ ] 1.2 Hacer que `reportarIncidencia` valide la descripción antes de la transacción y guarde el texto recortado, y verificar que el test de dominio pasa (incluida la comprobación de que no se crea ninguna fila al fallar) y que los tests de dominio de US-41 siguen en verde

## 2. API

- [ ] 2.1 Cambiar en `apps/api/src/routes/incidencias.ts` el esquema zod para que solo valide `tipo` y deje `descripcion` como `z.unknown()`; verificar que los tests de API de CA1 a CA5 de US-42 pasan y que los de US-41 siguen en verde

## 3. Cierre

- [ ] 3.1 Ejecutar `npm run build` y `npm test` y comprobar que toda la suite sigue en verde
- [ ] 3.2 Escribir `docs/trabajo/contrato-us-42-validar-descripcion.md` con el 422 `DESCRIPCION_INVALIDA`, los límites 5 y 200 y el orden de validación, con ejemplos que coincidan con la semilla (B-005), y comprobar que existe

## Workflow follow-up

- Los tests los escribe el probador antes del código (commit `US-42: tests en rojo`); el implementador no los edita.
- Revisión independiente, puerta G3 y archivado del change tras la aceptación.
