import { Router } from 'express';
import type { Deps } from './index.js';
import { caducarReservas, marcarExcedidos } from '../domain/mantenimiento.js';

export function mantenimientoRouter({ db, now }: Deps): Router {
  const router = Router();
  router.post('/mantenimiento/ejecutar', (_req, res) => {
    const t = now();
    res.status(200).json({ marcados: marcarExcedidos(db, t), caducadas: caducarReservas(db, t) });
  });
  return router;
}
