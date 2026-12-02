import { Router } from 'express';
import type { Db } from '../db/connection.js';
import type { Clock } from '../clock.js';

export interface Deps { db: Db; now: Clock }

/** Punto de montaje: cada épica añade UNA línea con su router. */
export function buildRouter(_deps: Deps): Router {
  const router = Router();
  return router;
}
