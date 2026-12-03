import { Router } from 'express';
import type { Deps } from './index.js';
import { marcarExcedidos } from '../domain/mantenimiento.js';

export function mantenimientoRouter({ db, now }: Deps): Router {
  const router = Router();
  router.post('/mantenimiento/ejecutar', (_req, res) => {
    res.status(200).json({ marcados: marcarExcedidos(db, now()) });
  });
  return router;
}
