import { randomInt, randomUUID } from 'node:crypto';
import type { Db } from '../db/connection.js';
import { DomainError } from './errors.js';
import { runRules, type Validator } from './rules.js';
import { dentroDeServicio } from './horario.js';
import { bateriaSuficiente, bateriaTrasViaje } from './bateria.js';
import { sinBloqueos, usuarioNoBloqueado, type BloqueoUsuarios } from './bloqueo.js';
import { actividadDeUsuario, sinPrestamoActivo, type Actividad } from './actividad.js';
import type { VehiculoFila } from './reservas.js';
import { docksLibres } from './docks.js';
import { LIMITE_PRESTAMO_MS, isoMadrid } from './mantenimiento.js';

export interface ReservaFila { id: string; vehiculo_id: string; usuario_id: string; estado: string }
export interface ReservaUltima { id: string; vehiculo_id: string; usuario_id: string; estado: string; expira_en: string }
export interface CtxDesbloquear { vehiculo: VehiculoFila; usuarioId: string; reservaActiva: ReservaFila | null; ultimaReserva?: ReservaUltima | null; actividad?: Actividad; bloqueado?: boolean }

const ALFABETO = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
const MAX_INTENTOS_CODIGO = 10;

/** R2 (desbloqueo): DISPONIBLE, o RESERVADO con reserva activa del mismo usuario. */
export const vehiculoDesbloqueable: Validator<CtxDesbloquear> = ({ vehiculo, usuarioId, reservaActiva }) => {
  if (vehiculo.estado === 'DISPONIBLE') return null;
  if (vehiculo.estado === 'RESERVADO' && reservaActiva && reservaActiva.usuario_id === usuarioId) return null;
  return new DomainError('VEHICULO_NO_DISPONIBLE', `El vehículo ${vehiculo.id} no está disponible (${vehiculo.estado})`);
};

/** R6: la reserva más reciente del usuario sobre el vehículo no puede estar caducada (ni vencida sin procesar). */
export const reservaNoCaducada: Validator<CtxDesbloquear> = ({ ultimaReserva }, now) => {
  if (!ultimaReserva) return null;
  const vencida = ultimaReserva.estado === 'ACTIVA' && now.getTime() >= new Date(ultimaReserva.expira_en).getTime();
  if (ultimaReserva.estado === 'CADUCADA' || vencida) return new DomainError('RESERVA_CADUCADA', `La reserva ${ultimaReserva.id} ha caducado`);
  return null;
};

/** Lista ordenada (R1..R6); las siguientes historias insertan aquí sus validadores. */
export const validadoresDesbloquear: Validator<CtxDesbloquear>[] = [dentroDeServicio, vehiculoDesbloqueable, usuarioNoBloqueado, sinPrestamoActivo, bateriaSuficiente, reservaNoCaducada];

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
    const ultimaReserva = (db.prepare('SELECT id, vehiculo_id, usuario_id, estado, expira_en FROM reservas WHERE vehiculo_id = ? AND usuario_id = ? ORDER BY creada_en DESC LIMIT 1').get(vehiculoId, usuarioId) as ReservaUltima | undefined) ?? null;
    const err = runRules(validadoresDesbloquear, { vehiculo, usuarioId, reservaActiva, ultimaReserva, actividad: actividadDeUsuario(db, usuarioId), bloqueado: bloqueos.estaBloqueado(usuarioId, now) }, now);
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

export interface PrestamoFila { id: string; codigo: string; vehiculo_id: string; usuario_id: string; estacion_origen_id: string; inicio: string; estado: string; excedido?: number }
export interface EstacionFila { id: string; nombre: string; capacidad: number; activa: number }
export interface CtxDevolver { prestamo: PrestamoFila; vehiculo: VehiculoFila; usuarioId: string; estacionId: string; estacion: EstacionFila | null; docksLibres: number }

/** R7: solo el titular del préstamo puede devolver. */
export const soloTitular: Validator<CtxDevolver> = ({ prestamo, usuarioId }) =>
  prestamo.usuario_id === usuarioId ? null : new DomainError('NO_ES_TITULAR', 'Solo el titular del préstamo puede devolver el vehículo');

/** R8: la estación debe existir y estar activa. */
export const estacionOperativa: Validator<CtxDevolver> = ({ estacion, estacionId }) =>
  estacion && estacion.activa ? null : new DomainError('ESTACION_NO_OPERATIVA', `La estación ${estacionId} no está operativa`);

/** R9: la estación debe tener algún dock libre. */
export const estacionConDock: Validator<CtxDevolver> = ({ docksLibres, estacionId }) =>
  docksLibres > 0 ? null : new DomainError('ESTACION_LLENA', `La estación ${estacionId} no tiene docks libres`);

/** Lista ordenada de reglas de devolución (R7, R8, R9). */
export const validadoresDevolver: Validator<CtxDevolver>[] = [soloTitular, estacionOperativa, estacionConDock];

export function devolverVehiculo(db: Db, now: Date, prestamoId: string, usuarioId: string, estacionId: string) {
  return db.transaction(() => {
    // Acepta el id interno o el código público BC-XXXX (el que devuelve desbloquear), para que la interfaz pueda devolver.
    const prestamo = db.prepare('SELECT * FROM prestamos WHERE id = ? OR codigo = ?').get(prestamoId, prestamoId) as PrestamoFila | undefined;
    if (!prestamo) throw new DomainError('NO_ENCONTRADO', `Préstamo no encontrado: ${prestamoId}`);
    if (prestamo.estado === 'FINALIZADO') throw new DomainError('PRESTAMO_YA_FINALIZADO', `El préstamo ${prestamoId} ya está finalizado`);
    const vehiculo = db.prepare('SELECT * FROM vehiculos WHERE id = ?').get(prestamo.vehiculo_id) as VehiculoFila;
    const estacion = (db.prepare('SELECT * FROM estaciones WHERE id = ?').get(estacionId) as EstacionFila | undefined) ?? null;
    const err = runRules(validadoresDevolver, { prestamo, vehiculo, usuarioId, estacionId, estacion, docksLibres: docksLibres(db, estacionId) }, now);
    if (err) throw err;
    const fin = now.toISOString();
    const minutos = Math.ceil((now.getTime() - new Date(prestamo.inicio).getTime()) / 60000);
    const inicioMs = new Date(prestamo.inicio).getTime();
    const excedido = prestamo.excedido === 1 || now.getTime() - inicioMs > LIMITE_PRESTAMO_MS;
    db.prepare("UPDATE prestamos SET estado = 'FINALIZADO', fin = ?, minutos = ?, estacion_destino_id = ?, excedido = ? WHERE id = ?").run(fin, minutos, estacionId, excedido ? 1 : 0, prestamo.id);
    const bateria = bateriaTrasViaje(vehiculo.tipo, vehiculo.bateria, minutos);
    db.prepare("UPDATE vehiculos SET estado = 'DISPONIBLE', estacion_id = ?, bateria = ? WHERE id = ?").run(estacionId, bateria, vehiculo.id);
    return {
      vehiculo: { id: vehiculo.id, tipo: vehiculo.tipo, estacionId, estado: 'DISPONIBLE', bateria },
      prestamo: {
        codigo: prestamo.codigo, vehiculoId: prestamo.vehiculo_id, usuarioId: prestamo.usuario_id,
        estacionOrigenId: prestamo.estacion_origen_id, estacionDestinoId: estacionId,
        inicio: prestamo.inicio, fin, minutos, estado: 'FINALIZADO' as const, excedido,
        excesoDesde: excedido ? isoMadrid(new Date(inicioMs + LIMITE_PRESTAMO_MS)) : null,
      },
    };
  })();
}
