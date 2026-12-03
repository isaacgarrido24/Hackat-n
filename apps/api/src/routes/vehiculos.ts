import { Router } from 'express';
import { z } from 'zod';
import type { Deps } from './index.js';
import { DomainError } from '../domain/errors.js';
import { aVehiculoPublico, type VehiculoDb } from '../domain/vehiculo-publico.js';
import { ESTADOS_PRESENTES } from '../domain/vehiculo-estados.js';

const filtros = z.object({
  tipo: z.enum(['BICI', 'PATINETE']).optional(),
  estacionId: z.string().min(1).optional(),
  soloDisponibles: z.enum(['true', 'false']).optional(),
  bateriaMin: z.coerce.number().int().min(0).max(100).optional(),
});

export function vehiculosRouter({ db }: Deps): Router {
  const router = Router();
  router.get('/vehiculos', (req, res) => {
    const q = filtros.parse(req.query); // forma primero (422), existencia después (404)
    if (q.estacionId !== undefined) {
      const e = db.prepare('SELECT 1 FROM estaciones WHERE id = ? AND activa = 1').get(q.estacionId);
      if (!e) throw new DomainError('NO_ENCONTRADO', 'Estación no encontrada');
    }
    const where = [`v.estado IN (${ESTADOS_PRESENTES.map(() => '?').join(',')})`];
    const params: (string | number)[] = [...ESTADOS_PRESENTES];
    if (q.tipo) { where.push('v.tipo = ?'); params.push(q.tipo); }
    if (q.estacionId !== undefined) { where.push('v.estacion_id = ?'); params.push(q.estacionId); }
    if (q.soloDisponibles === 'true') where.push("v.estado = 'DISPONIBLE'");
    if (q.bateriaMin !== undefined) { where.push("v.tipo = 'PATINETE' AND v.bateria >= ?"); params.push(q.bateriaMin); }
    const filas = db
      .prepare(
        `SELECT v.id, v.tipo, v.estacion_id, v.estado, v.bateria FROM vehiculos v
         JOIN estaciones e ON e.id = v.estacion_id AND e.activa = 1
         WHERE ${where.join(' AND ')} ORDER BY v.id`,
      )
      .all(...params) as VehiculoDb[];
    res.json(filas.map(aVehiculoPublico));
  });
  return router;
}
