# Proposal

## Why

No existe `apps/`. Las épicas E1–E4 las construyen cuatro personas en paralelo y necesitan un
andamiaje, un esquema de datos, datos semilla y un reloj inyectable compartidos. Sin una base común
única, cada rama inventaría su propia estructura y los merges chocarían.

## What Changes

- Monorepo npm workspaces (`apps/api`, `apps/web`) con los scripts de raíz que espera el CI
  (`dev`, `test`, `build`, `seed`).
- API Express 5 en el puerto 3001 con prefijo `/api`, factoría `createApp({ db, now })`,
  identificación del usuario de demo por la cabecera `X-Usuario-Id` y formato de error `{ code, message }`.
- Reloj inyectable (`now`); en tests, por defecto 2026-12-01 09:10 Europe/Madrid.
- Esquema SQLite con las tablas de E0 a E4.
- `npm run seed` con TODOS los datos semilla de E0–E4.
- Web mínima (React + Vite, puerto 5173, proxy `/api`) solo como esqueleto que compila.
- Sin endpoints de negocio, sin CR1 ni CR2.

## Capabilities

### New Capabilities
- `plataforma-base`: arranque, scripts, `createApp`, usuario de demo, errores y reloj inyectable.
- `esquema-datos`: tablas SQLite de E0 a E4 y estados del vehículo en un único módulo.
- `datos-semilla`: usuarios, estaciones, flota, bonos, préstamos excedidos de u3 e incidencia de B-060.

### Modified Capabilities

## Impact

- Crea `package.json` raíz, `apps/api`, `apps/web`, `.gitignore` para la BD.
- Todas las épicas dependen de la interfaz definida en `design.md`.
- Dependencias: express, better-sqlite3, zod, vitest, supertest, tsx, typescript, react, vite.
