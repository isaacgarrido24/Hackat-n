import type { Db } from '../db/connection.js';
import { DomainError } from './errors.js';
import type { Validator } from './rules.js';
import type { VehiculoFila } from './reservas.js';

export interface Actividad { prestamoEnCurso: boolean; reservaActivaVehiculoId: string | null }

/** Actividad del usuario: préstamo EN_CURSO y vehículo de su reserva ACTIVA (si la hay). */
export function actividadDeUsuario(db: Db, usuarioId: string): Actividad {
  const prestamo = db.prepare("SELECT 1 FROM prestamos WHERE usuario_id = ? AND estado = 'EN_CURSO' LIMIT 1").get(usuarioId);
  const reserva = db.prepare("SELECT vehiculo_id FROM reservas WHERE usuario_id = ? AND estado = 'ACTIVA' LIMIT 1").get(usuarioId) as
    | { vehiculo_id: string }
    | undefined;
  return { prestamoEnCurso: !!prestamo, reservaActivaVehiculoId: reserva?.vehiculo_id ?? null };
}

/** R4: un usuario no puede tener un préstamo en curso ni una reserva activa sobre otro vehículo. */
export const sinPrestamoActivo: Validator<{ vehiculo: VehiculoFila; actividad?: Actividad }> = ({ vehiculo, actividad }) => {
  if (!actividad) return null;
  if (actividad.prestamoEnCurso || (actividad.reservaActivaVehiculoId !== null && actividad.reservaActivaVehiculoId !== vehiculo.id)) {
    return new DomainError('PRESTAMO_ACTIVO', 'Ya tienes una reserva o un préstamo en curso');
  }
  return null;
};
