import type { Db } from '../db/connection.js';

/** Docks libres = capacidad menos vehículos DISPONIBLE/RESERVADO/AVERIADO presentes (E1 R2). */
export function docksLibres(db: Db, estacionId: string): number {
  const est = db.prepare('SELECT capacidad FROM estaciones WHERE id = ?').get(estacionId) as { capacidad: number } | undefined;
  if (!est) return 0;
  const { n } = db.prepare("SELECT COUNT(*) AS n FROM vehiculos WHERE estacion_id = ? AND estado IN ('DISPONIBLE','RESERVADO','AVERIADO')").get(estacionId) as { n: number };
  return est.capacidad - n;
}
