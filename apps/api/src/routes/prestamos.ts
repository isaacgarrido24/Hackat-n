import { Router } from 'express';
import type { Deps } from './index.js';
import { DomainError } from '../domain/errors.js';
import { reservarVehiculo } from '../domain/reservas.js';
import { desbloquearVehiculo } from '../domain/prestamos.js';

export function prestamosRouter({ db, now, bloqueos }: Deps): Router {
  const router = Router();
  router.post('/vehiculos/:id/reservar', (req, res, next) => {
    try {
      if (!req.usuario) throw new DomainError('VALIDACION', 'Falta la cabecera X-Usuario-Id');
      res.status(201).json(reservarVehiculo(db, now(), req.params.id!, req.usuario.id, bloqueos));
    } catch (e) {
      next(e);
    }
  });
  router.post('/vehiculos/:id/desbloquear', (req, res, next) => {
    try {
      if (!req.usuario) throw new DomainError('VALIDACION', 'Falta la cabecera X-Usuario-Id');
      res.status(201).json(desbloquearVehiculo(db, now(), req.params.id!, req.usuario.id, undefined, bloqueos));
    } catch (e) {
      next(e);
    }
  });
  return router;
}
