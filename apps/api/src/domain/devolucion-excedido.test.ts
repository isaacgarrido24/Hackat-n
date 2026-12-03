import { describe, expect, it } from 'vitest';
import { openDb, type Db } from '../db/connection.js';
import { seedDb } from '../db/seed.js';
import { devolverVehiculo } from './prestamos.js';

function nuevaDb(): Db {
  const db = openDb(':memory:');
  seedDb(db);
  return db;
}

const INICIO = '2026-12-01T08:10:00.000Z'; // 09:10 Madrid

function prestamoEnCurso(db: Db, excedido = 0): void {
  db.prepare("UPDATE vehiculos SET estado = 'EN_USO' WHERE id = 'B-001'").run();
  db.prepare(
    `INSERT INTO prestamos (id, codigo, vehiculo_id, usuario_id, estacion_origen_id, inicio, estado, excedido)
     VALUES ('PR-T1', 'BC-T001', 'B-001', 'u1', 'ST-01', ?, 'EN_CURSO', ?)`,
  ).run(INICIO, excedido);
}

function devolver(db: Db, finIso: string) {
  const r = devolverVehiculo(db, new Date(finIso), 'PR-T1', 'u1', 'ST-05');
  const fila = db.prepare('SELECT excedido FROM prestamos WHERE id = ?').get('PR-T1') as { excedido: number };
  return { r, fila };
}

describe('[US-23] devolverVehiculo marca el exceso', () => {
  it('[US-23] CA1 13:30 con préstamo de 09:10: excedido true, minutos 260 y excesoDesde 13:10 Madrid', () => {
    const db = nuevaDb();
    prestamoEnCurso(db);
    const { r, fila } = devolver(db, '2026-12-01T12:30:00.000Z');
    expect(r.prestamo.excedido).toBe(true);
    expect(r.prestamo.minutos).toBe(260);
    expect((r.prestamo as { excesoDesde?: string | null }).excesoDesde).toBe('2026-12-01T13:10:00+01:00');
    expect(fila.excedido).toBe(1);
  });

  it('[US-23] CA2 13:10 exacto (4 h justas): no excedido y excesoDesde null', () => {
    const db = nuevaDb();
    prestamoEnCurso(db);
    const { r, fila } = devolver(db, '2026-12-01T12:10:00.000Z');
    expect(r.prestamo.excedido).toBe(false);
    expect((r.prestamo as { excesoDesde?: string | null }).excesoDesde).toBeNull();
    expect(fila.excedido).toBe(0);
  });

  it('[US-23] CA3 13:10:01 (4 h y 1 s): excedido con excesoDesde 13:10', () => {
    const db = nuevaDb();
    prestamoEnCurso(db);
    const { r, fila } = devolver(db, '2026-12-01T12:10:01.000Z');
    expect(r.prestamo.excedido).toBe(true);
    expect((r.prestamo as { excesoDesde?: string | null }).excesoDesde).toBe('2026-12-01T13:10:00+01:00');
    expect(fila.excedido).toBe(1);
  });

  it('[US-23] CA4 09:50 (40 min): no excedido y excesoDesde null', () => {
    const db = nuevaDb();
    prestamoEnCurso(db);
    const { r, fila } = devolver(db, '2026-12-01T08:50:00.000Z');
    expect(r.prestamo.excedido).toBe(false);
    expect((r.prestamo as { excesoDesde?: string | null }).excesoDesde).toBeNull();
    expect(fila.excedido).toBe(0);
  });

  it('[US-23] CA5 préstamo ya marcado por el mantenimiento (excedido=1) sigue excedido al devolver', () => {
    const db = nuevaDb();
    prestamoEnCurso(db, 1);
    const { r, fila } = devolver(db, '2026-12-01T12:30:00.000Z');
    expect(r.prestamo.excedido).toBe(true);
    expect(fila.excedido).toBe(1);
  });
});
