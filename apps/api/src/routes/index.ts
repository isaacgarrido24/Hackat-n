import { Router } from 'express';
import type { Db } from '../db/connection.js';
import type { Clock } from '../clock.js';
import { bonosRouter } from './bonos.js';
import { estacionesRouter } from './estaciones.js';

export interface Deps { db: Db; now: Clock }

/** Punto de montaje: cada épica añade UNA línea con su router. */
export function buildRouter(deps: Deps): Router {
  const router = Router();
  router.use(bonosRouter(deps));
  router.use(estacionesRouter(deps));
  return router;
}
