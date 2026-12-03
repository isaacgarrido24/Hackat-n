import { Router } from 'express';
import { z } from 'zod';
import type { Deps } from './index.js';
import { DomainError } from '../domain/errors.js';
import { TIPOS_INCIDENCIA, reportarIncidencia } from '../domain/incidencias.js';

const cuerpo = z.object({
  tipo: z.enum(TIPOS_INCIDENCIA),
  descripcion: z.unknown().optional(),
});

export function incidenciasRouter({ db, now }: Deps): Router {
  const router = Router();
  router.post('/vehiculos/:id/incidencias', (req, res, next) => {
    try {
      if (!req.usuario) throw new DomainError('VALIDACION', 'Falta la cabecera X-Usuario-Id');
      const datos = cuerpo.parse(req.body);
      res.status(201).json(reportarIncidencia(db, now(), req.params.id!, req.usuario.id, datos));
    } catch (e) {
      next(e);
    }
  });
  return router;
}
