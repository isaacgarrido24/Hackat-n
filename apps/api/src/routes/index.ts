import { Router } from 'express';
import type { Db } from '../db/connection.js';
import type { Clock } from '../clock.js';
import { bonosRouter } from './bonos.js';
import { estacionesRouter } from './estaciones.js';
import { incidenciasRouter } from './incidencias.js';
import { prestamosRouter } from './prestamos.js';
import { mantenimientoRouter } from './mantenimiento.js';
import { vehiculosRouter } from './vehiculos.js';

import type { BloqueoUsuarios } from '../domain/bloqueo.js';

export interface Deps { db: Db; now: Clock; bloqueos?: BloqueoUsuarios }

/** Punto de montaje: cada épica añade UNA línea con su router. */
export function buildRouter(deps: Deps): Router {
  const router = Router();
  router.use(bonosRouter(deps));
  router.use(estacionesRouter(deps));
  router.use(incidenciasRouter(deps));
  router.use(prestamosRouter(deps));
  router.use(mantenimientoRouter(deps));
  router.use(vehiculosRouter(deps));
  return router;
}
