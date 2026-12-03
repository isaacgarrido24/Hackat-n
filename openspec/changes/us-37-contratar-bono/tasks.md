# Tasks

## 1. Dominio de bonos

- [x] 1.1 Crear `apps/api/src/domain/bonos.ts` con cálculo de `hasta` (+29 días), "hoy" en Europe/Madrid y detección de solapamiento; verificar con tests unitarios (CA1 `hasta`, CA4 `2027-01-13`, extremos incluidos).
- [x] 1.2 Validadores ordenados titular → fecha → solapamiento con `runRules`; verificar con tests que fijan el orden P5.

## 2. Endpoint

- [x] 2.1 Crear `apps/api/src/routes/bonos.ts` con `POST /usuarios/:id/bonos` (zod de forma, persistencia `BONO_<tipo>`, id `BN-<n>`, respuesta 201) y montarlo en `routes/index.ts`; verificar con tests HTTP de CA1–CA5 y los escenarios de forma/orden.
- [x] 2.2 Ejecutar `npm test` y `npm run build` y verificar que pasan completos.
