import { Router } from 'express';
import type { Deps } from './index.js';
import { DomainError } from '../domain/errors.js';
import { disponibilidad } from '../domain/disponibilidad.js';
import { aVehiculoPublico, type VehiculoDb } from '../domain/vehiculo-publico.js';
import { ESTADOS_PRESENTES } from '../domain/vehiculo-estados.js';

interface Fila { id: string; nombre: string; capacidad: number }

export function estacionesRouter({ db }: Deps): Router {
  const router = Router();
  const placeholders = ESTADOS_PRESENTES.map(() => '?').join(',');
  const vehiculosDe = db.prepare(
    `SELECT id, tipo, estacion_id, estado, bateria FROM vehiculos
     WHERE estacion_id = ? AND estado IN (${placeholders}) ORDER BY id`,
  );
  const cargar = (e: Fila) => {
    const vehiculos = vehiculosDe.all(e.id, ...ESTADOS_PRESENTES) as VehiculoDb[];
    return { id: e.id, nombre: e.nombre, capacidad: e.capacidad, ...disponibilidad(e.capacidad, vehiculos), vehiculos };
  };

  router.get('/estaciones', (_req, res) => {
    const filas = db.prepare('SELECT id, nombre, capacidad FROM estaciones WHERE activa = 1').all() as Fila[];
    const collator = new Intl.Collator('es-ES');
    filas.sort((a, b) => collator.compare(a.nombre, b.nombre));
    res.json(filas.map((f) => {
      const { vehiculos: _v, ...resto } = cargar(f);
      return resto;
    }));
  });

  router.get('/estaciones/:id', (req, res) => {
    const fila = db
      .prepare('SELECT id, nombre, capacidad FROM estaciones WHERE id = ? AND activa = 1')
      .get(req.params.id) as Fila | undefined;
    if (!fila) throw new DomainError('NO_ENCONTRADO', 'Estación no encontrada');
    const { vehiculos, ...resto } = cargar(fila);
    res.json({ ...resto, vehiculos: vehiculos.map(aVehiculoPublico) });
  });
  return router;
}
