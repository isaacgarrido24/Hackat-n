# Tasks

## 1. Andamiaje

- [x] 1.1 Crear `package.json` raíz con workspaces y scripts `dev`/`test`/`build`/`seed`, y `.gitignore` (node_modules, `apps/api/data/`); verificar con `npm install` sin errores
- [x] 1.2 Crear `apps/api` (TypeScript estricto, Vitest) y `apps/web` (Vite React TS mínimo); verificar con `npm run build` en código 0

## 2. Núcleo de la API

- [x] 2.1 Implementar `clock.ts` y `domain/errors.ts`, `domain/rules.ts`, `domain/vehiculo-estados.ts` con tests unitarios (reloj por defecto, `statusFor`, primer error); `npm test` en verde
- [x] 2.2 Implementar `app.ts`, `http/usuario.ts`, `http/errores.ts`, `routes/index.ts`, `server.ts` y `test/helpers.ts` con tests Supertest (usuario válido, u99 → 422, ruta inexistente → 404, DomainError → 409); `npm test` en verde

## 3. Esquema y semilla

- [x] 3.1 Implementar `db/connection.ts` y `db/schema.ts` con test de las siete tablas en `:memory:`
- [x] 3.2 Implementar `db/seed.ts` y `db/run.ts` con TODOS los datos de E0–E4 (usuarios, bonos, 9 estaciones, 80 vehículos, baterías, préstamos de u3, incidencia de B-060) y tests de recuentos, baterías e idempotencia; verificar `npm run seed` dos veces con la misma salida

## 4. Verificación integral

- [x] 4.1 Comprobar `npm install`, `npm run build`, `npm test`, `npm run seed` y `npm run dev` (API en 3001, web en 5173, proxy `/api`) y guardar la salida real
