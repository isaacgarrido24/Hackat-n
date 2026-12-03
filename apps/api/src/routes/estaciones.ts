import { Router } from 'express';
import type { Deps } from './index.js';

interface Fila { id: string; nombre: string; capacidad: number }

export function estacionesRouter({ db }: Deps): Router {
  const router = Router();
  router.get('/estaciones', (_req, res) => {
    const filas = db
      .prepare('SELECT id, nombre, capacidad FROM estaciones WHERE activa = 1')
      .all() as Fila[];
    const collator = new Intl.Collator('es-ES');
    filas.sort((a, b) => collator.compare(a.nombre, b.nombre));
    res.json(filas.map(({ id, nombre, capacidad }) => ({ id, nombre, capacidad })));
  });
  return router;
}
