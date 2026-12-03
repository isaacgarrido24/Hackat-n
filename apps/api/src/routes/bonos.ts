import { Router } from 'express';
import { z } from 'zod';
import type { Deps } from './index.js';
import { calcularHasta, validarContratacion, type BonoExistente } from '../domain/bonos.js';

const cuerpo = z.object({
  tipo: z.enum(['BASICO', 'PLUS']),
  desde: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'desde debe ser YYYY-MM-DD')
    .refine((s) => {
      const d = new Date(`${s}T00:00:00Z`);
      return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s;
    }, 'desde no es una fecha real'),
});

export function bonosRouter({ db, now }: Deps): Router {
  const router = Router();

  router.post('/usuarios/:id/bonos', (req, res, next) => {
    try {
      const { tipo, desde } = cuerpo.parse(req.body);
      const usuarioId = req.params.id as string;
      const hasta = calcularHasta(desde);
      const crear = db.transaction(() => {
        const existentes = db
          .prepare('SELECT desde, hasta FROM bonos WHERE usuario_id = ?')
          .all(usuarioId) as BonoExistente[];
        const err = validarContratacion({ usuarioId, actorId: req.usuario?.id, desde, hasta, existentes }, now());
        if (err) throw err;
        const max = db
          .prepare("SELECT COALESCE(MAX(CAST(SUBSTR(id, 4) AS INTEGER)), 0) m FROM bonos WHERE id LIKE 'BN-%'")
          .get() as { m: number };
        const id = `BN-${String(max.m + 1).padStart(3, '0')}`;
        db.prepare('INSERT INTO bonos (id, usuario_id, tipo, desde, hasta) VALUES (?, ?, ?, ?, ?)').run(
          id, usuarioId, `BONO_${tipo}`, desde, hasta,
        );
        return { id, usuarioId, tipo, desde, hasta };
      });
      res.status(201).json(crear());
    } catch (e) {
      next(e);
    }
  });

  return router;
}
