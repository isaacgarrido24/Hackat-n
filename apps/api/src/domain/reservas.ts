import type { Db } from '../db/connection.js';
import { DomainError } from './errors.js';
import { runRules, type Validator } from './rules.js';
import { dentroDeServicio } from './horario.js';
import { bateriaSuficiente } from './bateria.js';
import { sinBloqueos, usuarioNoBloqueado, type BloqueoUsuarios } from './bloqueo.js';
import { actividadDeUsuario, sinPrestamoActivo, type Actividad } from './actividad.js';

export const DURACION_RESERVA_MIN = 10;

export interface VehiculoFila { id: string; tipo: string; estacion_id: string | null; estado: string; bateria: number | null }
export interface CtxReservar { vehiculo: VehiculoFila; usuarioId: string; actividad?: Actividad; bloqueado?: boolean }

/** R2: el vehículo debe estar DISPONIBLE. */
export const vehiculoDisponible: Validator<CtxReservar> = ({ vehiculo }) =>
  vehiculo.estado === 'DISPONIBLE'
    ? null
    : new DomainError('VEHICULO_NO_DISPONIBLE', `El vehículo ${vehiculo.id} no está disponible (${vehiculo.estado})`);

/** Lista ordenada (R1..R6); las siguientes historias insertan aquí sus validadores. */
export const validadoresReservar: Validator<CtxReservar>[] = [dentroDeServicio, vehiculoDisponible, usuarioNoBloqueado, sinPrestamoActivo, bateriaSuficiente];

export interface ReservaCreada { id: string; vehiculoId: string; usuarioId: string; creadaEn: string; expiraEn: string; estado: 'ACTIVA' }

export function reservarVehiculo(db: Db, now: Date, vehiculoId: string, usuarioId: string, bloqueos: BloqueoUsuarios = sinBloqueos) {
  return db.transaction(() => {
    const vehiculo = db.prepare('SELECT * FROM vehiculos WHERE id = ?').get(vehiculoId) as VehiculoFila | undefined;
    if (!vehiculo) throw new DomainError('NO_ENCONTRADO', `Vehículo no encontrado: ${vehiculoId}`);
    const err = runRules(validadoresReservar, { vehiculo, usuarioId, actividad: actividadDeUsuario(db, usuarioId), bloqueado: bloqueos.estaBloqueado(usuarioId, now) }, now);
    if (err) throw err;
    const n = (db.prepare('SELECT COUNT(*) AS n FROM reservas').get() as { n: number }).n;
    const reserva: ReservaCreada = {
      id: `R-${n + 1}`,
      vehiculoId,
      usuarioId,
      creadaEn: now.toISOString(),
      expiraEn: new Date(now.getTime() + DURACION_RESERVA_MIN * 60_000).toISOString(),
      estado: 'ACTIVA',
    };
    db.prepare('INSERT INTO reservas (id, vehiculo_id, usuario_id, creada_en, expira_en, estado) VALUES (?,?,?,?,?,?)')
      .run(reserva.id, vehiculoId, usuarioId, reserva.creadaEn, reserva.expiraEn, reserva.estado);
    db.prepare("UPDATE vehiculos SET estado = 'RESERVADO' WHERE id = ?").run(vehiculoId);
    return {
      vehiculo: { id: vehiculo.id, tipo: vehiculo.tipo, estacionId: vehiculo.estacion_id, estado: 'RESERVADO', bateria: vehiculo.bateria },
      reserva,
    };
  })();
}
