# Design

## Context

Repositorio vacío de código (ver proposal.md). Stack fijado en `.claude/hints/stack-y-estandares.md`:
Node 22, TypeScript estricto, Express 5, better-sqlite3, zod, Vitest + Supertest, React + Vite.
Decisiones confirmadas: sección "Base común" de `.claude/memory/decisiones.md`.
Esta base define la INTERFAZ que usarán E1–E4; no contiene lógica de negocio ni endpoints de negocio.

## Goals / Non-Goals

**Goals:** una estructura única, esquema y semilla completos de E0–E4, reloj inyectable, errores uniformes.

**Non-Goals:** endpoints de negocio, `POST /api/mantenimiento/ejecutar` (lo crea E2, que es quien define
caducidad y excedidos), CR1/CR2, UI funcional, login.

## Decisions

### Estructura de ficheros (interfaz para las épicas)
```
package.json                      workspaces ["apps/*"], scripts dev/test/build/seed
apps/api/src/
  app.ts                          createApp({ db, now }): Express
  server.ts                       arranque: abre BD real, now = () => new Date(), puerto 3001
  clock.ts                        type Clock = () => Date; testClock(iso?) ; DEFAULT_TEST_NOW
  db/schema.ts                    createSchema(db)
  db/connection.ts                openDb(path | ':memory:')
  db/seed.ts                      seedDb(db) (idempotente); run.ts lo invoca con la BD real
  domain/errors.ts                class DomainError(code, message); statusFor(code)
  domain/rules.ts                 runRules(validators, ctx): DomainError | null (primer fallo)
  domain/vehiculo-estados.ts      EstadoVehiculo (única fuente; lo amplía CR1)
  http/usuario.ts                 middleware X-Usuario-Id → req.usuario {id, rol}
  http/errores.ts                 manejador de errores y 404 → { code, message }
  routes/index.ts                 punto de montaje: cada épica añade su router aquí
  test/helpers.ts                 makeTestApp({ now? }) → { app, db }, con semilla cargada
apps/web/                         Vite + React mínimo que compila
```

### Reloj
`Clock = () => Date`. Producción: `() => new Date()`. Tests: `DEFAULT_TEST_NOW` = 2026-12-01T09:10 Europe/Madrid
(08:10Z). Las reglas reciben `now: Date` como parámetro. Alternativa descartada: fake timers de Vitest
(ocultan la dependencia y no sirven para el servidor).

### Errores
`DomainError(code, message)`. `statusFor`: 422 para `DESCRIPCION_INVALIDA`, `FECHA_NO_PERMITIDA`,
`TIPO_NO_APLICABLE`, `VALIDACION`; 404 para `NO_ENCONTRADO`; 409 para el resto. Los errores de zod se
mapean a `VALIDACION` (422).

### Esquema (SQLite)
Tablas y claves: `usuarios(id, nombre, rol)`; `estaciones(id, nombre, capacidad, activa)`;
`vehiculos(id, tipo, estacion_id NULL, estado, bateria NULL)`;
`reservas(id, vehiculo_id, usuario_id, creada_en, expira_en, estado)`;
`prestamos(id, codigo UNIQUE, vehiculo_id, usuario_id, estacion_origen_id, estacion_destino_id NULL, inicio,
fin NULL, minutos NULL, estado, excedido, importe_cent, recargo_cent, bono_aplicado NULL)`;
`bonos(id, usuario_id, tipo, desde, hasta)`;
`incidencias(id, vehiculo_id, usuario_id, tipo, gravedad, descripcion, estado, creada_en, resuelta_en NULL)`.
Fechas en ISO 8601 UTC (texto); fechas de bono `YYYY-MM-DD`. `activa`/`excedido` como 0/1.
Alternativa descartada: ORM (dependencia extra, sin beneficio aquí).

### Datos semilla de u3 (SUPUESTOS no fijados por las épicas)
E0/E3 dan solo las fechas. Supuestos: préstamo del 2-nov 09:00→14:00 Europe/Madrid y del 20-nov 09:00→14:00
(300 min, `excedido`), vehículo B-001, origen y destino ST-01, `importe_cent` 600 (60 min gratis por
BONO_BASICO; 240 min = 16 bloques = 8 € limitado al tope 6 €), `recargo_cent` 500, `bono_aplicado` BASICO,
códigos `BC-SD01` y `BC-SD02`. El 2.º exceso es a las 14:00 del 20-nov → bloqueo hasta 27-nov 14:00 (ya vencido
el 1-dic). Ninguno cae en el top-7-días ni en "hoy" del panel.

## Risks / Trade-offs

- [Los supuestos de u3 pueden no coincidir con lo que esperen los tests de E3] → marcados arriba; confirmar en G2.
- [Pegado de varias épicas en `routes/index.ts`] → una línea por épica, conflicto trivial.
- [better-sqlite3 es nativo] → comprobar `npm install` en las 4 máquinas.
