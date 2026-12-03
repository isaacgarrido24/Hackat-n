import { Router } from 'express';
import type { Deps } from './index.js';
import { DomainError } from '../domain/errors.js';
import { reservarVehiculo } from '../domain/reservas.js';
import { desbloquearVehiculo, devolverVehiculo } from '../domain/prestamos.js';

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
  router.post('/prestamos/:id/devolver', (req, res, next) => {
    try {
      if (!req.usuario) throw new DomainError('VALIDACION', 'Falta la cabecera X-Usuario-Id');
      const estacionId = (req.body as { estacionId?: unknown } | undefined)?.estacionId;
      if (typeof estacionId !== 'string' || estacionId === '') throw new DomainError('VALIDACION', 'Falta estacionId en el cuerpo');
      res.status(200).json(devolverVehiculo(db, now(), req.params.id!, req.usuario.id, estacionId));
    } catch (e) {
      next(e);
    }
  });
  return router;
}
