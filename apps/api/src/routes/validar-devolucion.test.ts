import request from 'supertest';
import { describe, expect, it } from 'vitest';
import type { Db } from '../db/connection.js';
import { makeTestApp } from '../test/helpers.js';

const NOW = () => new Date('2026-12-01T08:50:00.000Z');

function prestamoEnCurso(db: Db, id: string, vehiculoId: string, usuarioId: string): void {
  const origen = (db.prepare('SELECT estacion_id AS e FROM vehiculos WHERE id = ?').get(vehiculoId) as { e: string }).e;
  db.prepare("UPDATE vehiculos SET estado = 'EN_USO' WHERE id = ?").run(vehiculoId);
  db.prepare(
    `INSERT INTO prestamos (id, codigo, vehiculo_id, usuario_id, estacion_origen_id, inicio, estado)
     VALUES (?, ?, ?, ?, ?, ?, 'EN_CURSO')`,
  ).run(id, 'BC-T001', vehiculoId, usuarioId, origen, '2026-12-01T08:10:00.000Z');
}

/** Completa la estación con vehículos DISPONIBLE hasta tener `n` presentes (SQL parametrizado). */
function llenarHasta(db: Db, estacionId: string, n: number): void {
  const actual = (db.prepare(
    "SELECT COUNT(*) AS c FROM vehiculos WHERE estacion_id = ? AND estado IN ('DISPONIBLE','RESERVADO','AVERIADO')",
  ).get(estacionId) as { c: number }).c;
  const ins = db.prepare("INSERT INTO vehiculos (id, tipo, estacion_id, estado, bateria) VALUES (?, 'BICI', ?, 'DISPONIBLE', NULL)");
  for (let i = actual; i < n; i++) ins.run(`B-X${estacionId}-${i}`, estacionId);
}

const prestamoFila = (db: Db) => db.prepare('SELECT * FROM prestamos WHERE id = ?').get('PR-T1');
const vehiculoFila = (db: Db) => db.prepare('SELECT * FROM vehiculos WHERE id = ?').get('B-001');

async function devolver(app: Parameters<typeof request>[0], usuario: string, estacionId: string) {
  return request(app).post('/api/prestamos/PR-T1/devolver').set('X-Usuario-Id', usuario).send({ estacionId });
}

describe('POST /api/prestamos/:id/devolver (validaciones US-21)', () => {
  it('[US-21] CA1 Devuelve quien no es titular: 409 NO_ES_TITULAR y nada cambia', async () => {
    const { app, db } = makeTestApp({ now: NOW });
    prestamoEnCurso(db, 'PR-T1', 'B-001', 'u1');
    const pAntes = prestamoFila(db);
    const vAntes = vehiculoFila(db);
    const res = await devolver(app, 'u2', 'ST-05');
    expect(res.status).toBe(409);
    expect(res.body.code).toBe('NO_ES_TITULAR');
    expect(typeof res.body.message).toBe('string');
    expect(prestamoFila(db)).toEqual(pAntes);
    expect(vehiculoFila(db)).toEqual(vAntes);
    expect(db.prepare('SELECT estado FROM prestamos WHERE id = ?').get('PR-T1')).toEqual({ estado: 'EN_CURSO' });
    expect(db.prepare('SELECT estado FROM vehiculos WHERE id = ?').get('B-001')).toEqual({ estado: 'EN_USO' });
  });

  it('[US-21] CA2 Estación en obras ST-09: 409 ESTACION_NO_OPERATIVA y nada cambia', async () => {
    const { app, db } = makeTestApp({ now: NOW });
    prestamoEnCurso(db, 'PR-T1', 'B-001', 'u1');
    const pAntes = prestamoFila(db);
    const vAntes = vehiculoFila(db);
    const res = await devolver(app, 'u1', 'ST-09');
    expect(res.status).toBe(409);
    expect(res.body.code).toBe('ESTACION_NO_OPERATIVA');
    expect(typeof res.body.message).toBe('string');
    expect(prestamoFila(db)).toEqual(pAntes);
    expect(vehiculoFila(db)).toEqual(vAntes);
  });

  it('[US-21] CA3 Estación inexistente ST-99: 409 ESTACION_NO_OPERATIVA y nada cambia', async () => {
    const { app, db } = makeTestApp({ now: NOW });
    prestamoEnCurso(db, 'PR-T1', 'B-001', 'u1');
    const pAntes = prestamoFila(db);
    const vAntes = vehiculoFila(db);
    const res = await devolver(app, 'u1', 'ST-99');
    expect(res.status).toBe(409);
    expect(res.body.code).toBe('ESTACION_NO_OPERATIVA');
    expect(prestamoFila(db)).toEqual(pAntes);
    expect(vehiculoFila(db)).toEqual(vAntes);
  });

  it('[US-21] CA4 ST-07 con 12 vehículos y capacidad 12: 409 ESTACION_LLENA y nada cambia', async () => {
    const { app, db } = makeTestApp({ now: NOW });
    llenarHasta(db, 'ST-07', 12);
    prestamoEnCurso(db, 'PR-T1', 'B-001', 'u1');
    const pAntes = prestamoFila(db);
    const vAntes = vehiculoFila(db);
    const res = await devolver(app, 'u1', 'ST-07');
    expect(res.status).toBe(409);
    expect(res.body.code).toBe('ESTACION_LLENA');
    expect(typeof res.body.message).toBe('string');
    expect(prestamoFila(db)).toEqual(pAntes);
    expect(vehiculoFila(db)).toEqual(vAntes);
  });

  it('[US-21] CA5 ST-07 con 11 vehículos y capacidad 12: 200 y B-001 DISPONIBLE en ST-07', async () => {
    const { app, db } = makeTestApp({ now: NOW });
    llenarHasta(db, 'ST-07', 11);
    prestamoEnCurso(db, 'PR-T1', 'B-001', 'u1');
    const res = await devolver(app, 'u1', 'ST-07');
    expect(res.status).toBe(200);
    expect(res.body.prestamo.estado).toBe('FINALIZADO');
    expect(res.body.vehiculo).toMatchObject({ id: 'B-001', estado: 'DISPONIBLE', estacionId: 'ST-07' });
  });

  it('[US-21] CA6 Otro titular y ST-07 llena: 409 NO_ES_TITULAR y no ESTACION_LLENA', async () => {
    const { app, db } = makeTestApp({ now: NOW });
    llenarHasta(db, 'ST-07', 12);
    prestamoEnCurso(db, 'PR-T1', 'B-001', 'u1');
    const res = await devolver(app, 'u2', 'ST-07');
    expect(res.status).toBe(409);
    expect(res.body.code).toBe('NO_ES_TITULAR');
    expect(res.body.code).not.toBe('ESTACION_LLENA');
  });

  it('[US-21] CA7 Estación inactiva y llena: 409 ESTACION_NO_OPERATIVA y no ESTACION_LLENA', async () => {
    const { app, db } = makeTestApp({ now: NOW });
    llenarHasta(db, 'ST-07', 12);
    db.prepare('UPDATE estaciones SET activa = 0 WHERE id = ?').run('ST-07');
    prestamoEnCurso(db, 'PR-T1', 'B-001', 'u1');
    const res = await devolver(app, 'u1', 'ST-07');
    expect(res.status).toBe(409);
    expect(res.body.code).toBe('ESTACION_NO_OPERATIVA');
    expect(res.body.code).not.toBe('ESTACION_LLENA');
  });

  it('[US-21] CA8 Otro titular y ST-09 inactiva: 409 NO_ES_TITULAR y no ESTACION_NO_OPERATIVA', async () => {
    const { app, db } = makeTestApp({ now: NOW });
    prestamoEnCurso(db, 'PR-T1', 'B-001', 'u1');
    const res = await devolver(app, 'u2', 'ST-09');
    expect(res.status).toBe(409);
    expect(res.body.code).toBe('NO_ES_TITULAR');
    expect(res.body.code).not.toBe('ESTACION_NO_OPERATIVA');
  });
});
