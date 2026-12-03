import { describe, expect, it } from 'vitest';
import { openDb, type Db } from '../db/connection.js';
import { seedDb } from '../db/seed.js';
import { devolverVehiculo, validadoresDevolver } from './prestamos.js';

function nuevaDb(): Db {
  const db = openDb(':memory:');
  seedDb(db);
  return db;
}

function prestamoEnCurso(db: Db, id: string, vehiculoId: string, usuarioId: string, inicioIso: string): void {
  const origen = (db.prepare('SELECT estacion_id AS e FROM vehiculos WHERE id = ?').get(vehiculoId) as { e: string }).e;
  db.prepare("UPDATE vehiculos SET estado = 'EN_USO' WHERE id = ?").run(vehiculoId);
  db.prepare(
    `INSERT INTO prestamos (id, codigo, vehiculo_id, usuario_id, estacion_origen_id, inicio, estado)
     VALUES (?, ?, ?, ?, ?, ?, 'EN_CURSO')`,
  ).run(id, 'BC-T001', vehiculoId, usuarioId, origen, inicioIso);
}

const INICIO = '2026-12-01T08:10:00.000Z'; // 09:10 Madrid

describe('[US-20] devolverVehiculo', () => {
  it('[US-20] CA1 40 min exactos: minutos 40, préstamo FINALIZADO en ST-05 y vehículo DISPONIBLE en ST-05', () => {
    const db = nuevaDb();
    prestamoEnCurso(db, 'PR-T1', 'B-001', 'u1', INICIO);
    const r = devolverVehiculo(db, new Date('2026-12-01T08:50:00.000Z'), 'PR-T1', 'u1', 'ST-05');
    expect(r.vehiculo).toMatchObject({ id: 'B-001', estado: 'DISPONIBLE', estacionId: 'ST-05' });
    expect(r.prestamo).toMatchObject({
      codigo: 'BC-T001', vehiculoId: 'B-001', usuarioId: 'u1', inicio: INICIO, fin: '2026-12-01T08:50:00.000Z',
      minutos: 40, estado: 'FINALIZADO', excedido: false, estacionDestinoId: 'ST-05',
    });
    const p = db.prepare('SELECT estado, minutos, estacion_destino_id AS d FROM prestamos WHERE id = ?').get('PR-T1');
    expect(p).toEqual({ estado: 'FINALIZADO', minutos: 40, d: 'ST-05' });
  });

  it('[US-20] CA2 40 min 30 s dan 41 minutos', () => {
    const db = nuevaDb();
    prestamoEnCurso(db, 'PR-T1', 'B-001', 'u1', INICIO);
    const r = devolverVehiculo(db, new Date('2026-12-01T08:50:30.000Z'), 'PR-T1', 'u1', 'ST-05');
    expect(r.prestamo.minutos).toBe(41);
  });

  it('[US-20] CA3 A las 22:30 se puede devolver', () => {
    const db = nuevaDb();
    prestamoEnCurso(db, 'PR-T1', 'B-001', 'u1', '2026-12-01T20:30:00.000Z');
    const r = devolverVehiculo(db, new Date('2026-12-01T21:30:00.000Z'), 'PR-T1', 'u1', 'ST-05');
    expect(r.prestamo.estado).toBe('FINALIZADO');
  });

  it('[US-20] CA4 Préstamo FINALIZADO: PRESTAMO_YA_FINALIZADO y no cambia nada', () => {
    const db = nuevaDb();
    prestamoEnCurso(db, 'PR-T1', 'B-001', 'u1', INICIO);
    devolverVehiculo(db, new Date('2026-12-01T08:50:00.000Z'), 'PR-T1', 'u1', 'ST-05');
    const pAntes = db.prepare('SELECT * FROM prestamos WHERE id = ?').get('PR-T1');
    const vAntes = db.prepare('SELECT * FROM vehiculos WHERE id = ?').get('B-001');
    expect(() => devolverVehiculo(db, new Date('2026-12-01T09:30:00.000Z'), 'PR-T1', 'u1', 'ST-01'))
      .toThrowError(expect.objectContaining({ code: 'PRESTAMO_YA_FINALIZADO' }));
    expect(db.prepare('SELECT * FROM prestamos WHERE id = ?').get('PR-T1')).toEqual(pAntes);
    expect(db.prepare('SELECT * FROM vehiculos WHERE id = ?').get('B-001')).toEqual(vAntes);
  });

  it('[US-20] CA5 Préstamo inexistente: NO_ENCONTRADO', () => {
    const db = nuevaDb();
    expect(() => devolverVehiculo(db, new Date(INICIO), 'no-existe', 'u1', 'ST-05'))
      .toThrowError(expect.objectContaining({ code: 'NO_ENCONTRADO' }));
  });

  it('[US-20] validadoresDevolver está exportada y vacía (punto de inserción de US-21)', () => {
    expect(Array.isArray(validadoresDevolver)).toBe(true);
    expect(validadoresDevolver).toHaveLength(0);
  });
});
