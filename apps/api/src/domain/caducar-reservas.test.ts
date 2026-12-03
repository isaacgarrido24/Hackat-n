import { describe, expect, it } from 'vitest';
import { openDb } from '../db/connection.js';
import { createSchema } from '../db/schema.js';
import { seedDb } from '../db/seed.js';
import { caducarReservas } from './mantenimiento.js';
import { reservaNoCaducada, validadoresDesbloquear, type CtxDesbloquear } from './prestamos.js';
import type { VehiculoFila } from './reservas.js';

const CREADA = '2026-12-01T08:10:00.000Z';
const EXPIRA = '2026-12-01T08:20:00.000Z';
const t = (iso: string) => new Date(`2026-12-01T${iso}Z`); // UTC; Madrid = +1 h

function nuevaDb(vehiculoEstado = 'RESERVADO', estado = 'ACTIVA') {
  const db = openDb(':memory:');
  createSchema(db);
  seedDb(db);
  db.prepare('UPDATE vehiculos SET estado = ? WHERE id = ?').run(vehiculoEstado, 'P-002');
  db.prepare(
    'INSERT INTO reservas (id, vehiculo_id, usuario_id, creada_en, expira_en, estado) VALUES (?, ?, ?, ?, ?, ?)',
  ).run('R-1', 'P-002', 'u1', CREADA, EXPIRA, estado);
  return db;
}
const reserva = (db: ReturnType<typeof nuevaDb>) => (db.prepare("SELECT estado FROM reservas WHERE id = 'R-1'").get() as { estado: string }).estado;
const vehiculo = (db: ReturnType<typeof nuevaDb>) => (db.prepare("SELECT estado FROM vehiculos WHERE id = 'P-002'").get() as { estado: string }).estado;

describe('[US-18] caducarReservas', () => {
  it('[US-18] CA1 a las 09:21 caduca la reserva, devuelve {id, vehiculoId, expiraEn} y el vehículo vuelve a DISPONIBLE', () => {
    const db = nuevaDb();
    expect(caducarReservas(db, t('08:21:00.000'))).toEqual([{ id: 'R-1', vehiculoId: 'P-002', expiraEn: EXPIRA }]);
    expect(reserva(db)).toBe('CADUCADA');
    expect(vehiculo(db)).toBe('DISPONIBLE');
  });
  it('[US-18] CA2 a las 09:15 no caduca nada', () => {
    const db = nuevaDb();
    expect(caducarReservas(db, t('08:15:00.000'))).toEqual([]);
    expect(reserva(db)).toBe('ACTIVA');
    expect(vehiculo(db)).toBe('RESERVADO');
  });
  it('[US-18] CA6 a las 09:19:59 no caduca y a las 09:20:00 exactas sí', () => {
    const db = nuevaDb();
    expect(caducarReservas(db, t('08:19:59.000'))).toEqual([]);
    expect(reserva(db)).toBe('ACTIVA');
    expect(caducarReservas(db, t('08:20:00.000'))).toHaveLength(1);
    expect(reserva(db)).toBe('CADUCADA');
  });
  it('[US-18] CA1 una segunda ejecución no repite la caducada', () => {
    const db = nuevaDb();
    const now = t('08:21:00.000');
    expect(caducarReservas(db, now)).toHaveLength(1);
    expect(caducarReservas(db, now)).toEqual([]);
    expect(reserva(db)).toBe('CADUCADA');
  });
  it('[US-18] CA1 el vehículo que ya no está RESERVADO no vuelve a DISPONIBLE', () => {
    const db = nuevaDb('EN_USO');
    expect(caducarReservas(db, t('08:21:00.000'))).toHaveLength(1);
    expect(reserva(db)).toBe('CADUCADA');
    expect(vehiculo(db)).toBe('EN_USO');
  });
  it('[US-18] CA1 una reserva CONSUMIDA no se toca', () => {
    const db = nuevaDb('EN_USO', 'CONSUMIDA');
    expect(caducarReservas(db, t('08:21:00.000'))).toEqual([]);
    expect(reserva(db)).toBe('CONSUMIDA');
    expect(vehiculo(db)).toBe('EN_USO');
  });
});

// Contexto esperado: ultimaReserva = reserva más reciente del usuario sobre el vehículo (filas en snake_case) o null.
const veh = { id: 'P-002', estado: 'DISPONIBLE', bateria: 100 } as unknown as VehiculoFila;
const ctx = (ultimaReserva: unknown) => ({ vehiculo: veh, usuarioId: 'u1', reservaActiva: null, ultimaReserva }) as unknown as CtxDesbloquear;
const fila = (estado: string) => ({ id: 'R-1', vehiculo_id: 'P-002', usuario_id: 'u1', estado, expira_en: EXPIRA });

describe('[US-18] reservaNoCaducada (R6)', () => {
  it('[US-18] CA3 reserva CADUCADA: RESERVA_CADUCADA aunque el vehículo esté DISPONIBLE', () => {
    expect(reservaNoCaducada(ctx(fila('CADUCADA')), t('08:21:00.000'))?.code).toBe('RESERVA_CADUCADA');
  });
  it('[US-18] CA4 reserva ACTIVA vencida a las 09:21: RESERVA_CADUCADA', () => {
    expect(reservaNoCaducada(ctx(fila('ACTIVA')), t('08:21:00.000'))?.code).toBe('RESERVA_CADUCADA');
  });
  it('[US-18] CA5 reserva ACTIVA a las 09:19:59: sin error', () => {
    expect(reservaNoCaducada(ctx(fila('ACTIVA')), t('08:19:59.000'))).toBeNull();
  });
  it('[US-18] CA6 reserva ACTIVA a las 09:20:00 exactas: RESERVA_CADUCADA', () => {
    expect(reservaNoCaducada(ctx(fila('ACTIVA')), t('08:20:00.000'))?.code).toBe('RESERVA_CADUCADA');
  });
  it('[US-18] CA6 sin reserva previa (null): sin error', () => {
    expect(reservaNoCaducada(ctx(null), t('08:21:00.000'))).toBeNull();
  });
  it('[US-18] CA6 reserva CONSUMIDA: sin error', () => {
    expect(reservaNoCaducada(ctx(fila('CONSUMIDA')), t('08:21:00.000'))).toBeNull();
  });
  it('[US-18] CA6 es el último de validadoresDesbloquear', () => {
    expect(validadoresDesbloquear[validadoresDesbloquear.length - 1]).toBe(reservaNoCaducada);
  });
});
