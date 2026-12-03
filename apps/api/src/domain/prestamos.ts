import { randomInt, randomUUID } from 'node:crypto';
import type { Db } from '../db/connection.js';
import { DomainError } from './errors.js';
import { runRules, type Validator } from './rules.js';
import { dentroDeServicio } from './horario.js';
import { bateriaSuficiente } from './bateria.js';
import { sinBloqueos, usuarioNoBloqueado, type BloqueoUsuarios } from './bloqueo.js';
import { actividadDeUsuario, sinPrestamoActivo, type Actividad } from './actividad.js';
import type { VehiculoFila } from './reservas.js';

export interface ReservaFila { id: string; vehiculo_id: string; usuario_id: string; estado: string }
export interface CtxDesbloquear { vehiculo: VehiculoFila; usuarioId: string; reservaActiva: ReservaFila | null; actividad?: Actividad; bloqueado?: boolean }

const ALFABETO = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
const MAX_INTENTOS_CODIGO = 10;

/** R2 (desbloqueo): DISPONIBLE, o RESERVADO con reserva activa del mismo usuario. */
export const vehiculoDesbloqueable: Validator<CtxDesbloquear> = ({ vehiculo, usuarioId, reservaActiva }) => {
  if (vehiculo.estado === 'DISPONIBLE') return null;
  if (vehiculo.estado === 'RESERVADO' && reservaActiva && reservaActiva.usuario_id === usuarioId) return null;
  return new DomainError('VEHICULO_NO_DISPONIBLE', `El vehículo ${vehiculo.id} no está disponible (${vehiculo.estado})`);
};

/** Lista ordenada (R1..R6); las siguientes historias insertan aquí sus validadores. */
export const validadoresDesbloquear: Validator<CtxDesbloquear>[] = [dentroDeServicio, vehiculoDesbloqueable, usuarioNoBloqueado, sinPrestamoActivo, bateriaSuficiente];

export function codigoAleatorio(): string {
  let s = 'BC-';
  for (let i = 0; i < 4; i++) s += ALFABETO[randomInt(ALFABETO.length)];
  return s;
}

/** Genera un código BC-XXXX que no exista aún; reintenta ante colisión. */
export function generarCodigoPrestamo(db: Db, generar: () => string = codigoAleatorio): string {
  for (let i = 0; i < MAX_INTENTOS_CODIGO; i++) {
    const c = generar();
    if (!db.prepare('SELECT 1 FROM prestamos WHERE codigo = ?').get(c)) return c;
  }
  throw new Error('No se pudo generar un código de préstamo único');
}

export function desbloquearVehiculo(db: Db, now: Date, vehiculoId: string, usuarioId: string, generar?: () => string, bloqueos: BloqueoUsuarios = sinBloqueos) {
  return db.transaction(() => {
    const vehiculo = db.prepare('SELECT * FROM vehiculos WHERE id = ?').get(vehiculoId) as VehiculoFila | undefined;
    if (!vehiculo) throw new DomainError('NO_ENCONTRADO', `Vehículo no encontrado: ${vehiculoId}`);
    const reservaActiva = (db.prepare("SELECT * FROM reservas WHERE vehiculo_id = ? AND estado = 'ACTIVA'").get(vehiculoId) as ReservaFila | undefined) ?? null;
    const err = runRules(validadoresDesbloquear, { vehiculo, usuarioId, reservaActiva, actividad: actividadDeUsuario(db, usuarioId), bloqueado: bloqueos.estaBloqueado(usuarioId, now) }, now);
    if (err) throw err;
    const prestamo = {
      id: `PR-${randomUUID()}`,
      codigo: generarCodigoPrestamo(db, generar),
      vehiculoId,
      usuarioId,
      estacionOrigenId: vehiculo.estacion_id as string,
      estacionDestinoId: null as string | null,
      inicio: now.toISOString(),
      fin: null as string | null,
      minutos: null as number | null,
      estado: 'EN_CURSO' as const,
      excedido: false,
    };
    db.prepare(
      `INSERT INTO prestamos (id, codigo, vehiculo_id, usuario_id, estacion_origen_id, estacion_destino_id, inicio, fin, minutos, estado, excedido)
       VALUES (?,?,?,?,?,?,?,?,?,?,0)`,
    ).run(prestamo.id, prestamo.codigo, vehiculoId, usuarioId, prestamo.estacionOrigenId, null, prestamo.inicio, null, null, prestamo.estado);
    db.prepare("UPDATE vehiculos SET estado = 'EN_USO' WHERE id = ?").run(vehiculoId);
    if (reservaActiva) db.prepare("UPDATE reservas SET estado = 'CONSUMIDA' WHERE id = ?").run(reservaActiva.id);
    const { id: _id, ...pub } = prestamo;
    return {
      vehiculo: { id: vehiculo.id, tipo: vehiculo.tipo, estacionId: vehiculo.estacion_id, estado: 'EN_USO', bateria: vehiculo.bateria },
      prestamo: pub,
    };
  })();
}
