import express, { type Express } from 'express';
import type { Db } from './db/connection.js';
import type { Clock } from './clock.js';
import { usuarioMiddleware } from './http/usuario.js';
import { manejadorErrores, noEncontrado } from './http/errores.js';
import type { BloqueoUsuarios } from './domain/bloqueo.js';
import { buildRouter } from './routes/index.js';

export function createApp({ db, now, bloqueos }: { db: Db; now: Clock; bloqueos?: BloqueoUsuarios }): Express {
  const app = express();
  app.use(express.json());
  const api = express.Router();
  api.use(usuarioMiddleware(db));
  api.use(buildRouter({ db, now, ...(bloqueos ? { bloqueos } : {}) }));
  api.use(noEncontrado);
  app.use('/api', api);
  app.use(noEncontrado);
  app.use(manejadorErrores);
  return app;
}
