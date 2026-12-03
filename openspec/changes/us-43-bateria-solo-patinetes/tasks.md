# Tasks

## 1. Dominio

- [ ] 1.1 Hacer que `reportarIncidencia` lea `id` y `tipo` del vehículo y lance `TIPO_NO_APLICABLE` si el tipo es `BATERIA` y el vehículo no es un `PATINETE`, tras el 404 y sin crear fila; verificar con el test de dominio (bici rechaza, patinete acepta, otros tipos sobre bici aceptan, no se crea fila al fallar) y que los tests de dominio de US-41 y US-42 siguen en verde

## 2. API

- [ ] 2.1 Comprobar que `apps/api/src/routes/incidencias.ts` no necesita cambios y verificar que los tests de API de CA1 a CA3 de US-43 pasan y que los de US-41 y US-42 siguen en verde

## 3. Cierre

- [ ] 3.1 Ejecutar `npm run build` y `npm test` y comprobar que toda la suite sigue en verde
- [ ] 3.2 Escribir `docs/trabajo/contrato-us-43-bateria-solo-patinetes.md` con el 422 `TIPO_NO_APLICABLE`, la regla y el orden de validación, con ejemplos que coincidan con la semilla (B-005, P-018), y comprobar que existe

## Workflow follow-up

- Los tests los escribe el probador antes del código (commit `US-43: tests en rojo`); el implementador no los edita.
- Revisión independiente, puerta G3 y archivado del change tras la aceptación.
