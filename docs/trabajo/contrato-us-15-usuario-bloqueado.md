# Contrato US-15: usuario bloqueado

Sin rutas nuevas. `POST /api/vehiculos/:id/reservar` y `POST /api/vehiculos/:id/desbloquear` ganan un error:

- 409 `USUARIO_BLOQUEADO` (message genérico). Cuerpo estándar de error. Orden de reglas: R1, R2, R3 (bloqueo), R4, R5.

## Puerto para E3

```ts
// apps/api/src/domain/bloqueo.ts
export interface BloqueoUsuarios { estaBloqueado(usuarioId: string, ahora: Date): boolean }
export const sinBloqueos: BloqueoUsuarios; // por defecto: nadie bloqueado
```

`createApp({ db, now, bloqueos? })`: `bloqueos` es opcional (retrocompatible).

Conexión en `apps/api/src/server.ts` (E3):

```ts
const bloqueos: BloqueoUsuarios = { estaBloqueado: (id, ahora) => /* consulta de sanciones */ false };
const app = createApp({ db, now: () => new Date(), bloqueos });
```
