import request from 'supertest';
import { describe, expect, it } from 'vitest';
import type { Db } from '../db/connection.js';
import { makeTestApp } from '../test/helpers.js';

const n = (db: Db, tabla: 'reservas' | 'prestamos') =>
  (db.prepare(`SELECT COUNT(*) AS n FROM ${tabla}`).get() as { n: number }).n;
const estado = (db: Db, id: string) =>
  (db.prepare('SELECT estado FROM vehiculos WHERE id = ?').get(id) as { estado: string }).estado;

function enUso(db: Db, vehiculo: string, usuario: string) {
  db.prepare("UPDATE vehiculos SET estado = 'EN_USO' WHERE id = ?").run(vehiculo);
  db.prepare(
    `INSERT INTO prestamos (id, codigo, vehiculo_id, usuario_id, estacion_origen_id, estacion_destino_id,
       inicio, fin, minutos, estado)
     VALUES ('PR-T014', 'BC-T014', ?, ?, 'ST-01', NULL, '2026-12-01T08:00:00.000Z', NULL, NULL, 'EN_CURSO')`,
  ).run(vehiculo, usuario);
}

function reservaActiva(db: Db, id: string, usuario: string) {
  db.prepare("UPDATE vehiculos SET estado = 'RESERVADO' WHERE id = ?").run(id);
  db.prepare(
    "INSERT INTO reservas (id, vehiculo_id, usuario_id, creada_en, expira_en, estado) VALUES (?, ?, ?, ?, ?, 'ACTIVA')",
  ).run(`R-${id}`, id, usuario, '2026-12-01T08:05:00.000Z', '2026-12-01T08:15:00.000Z');
}

describe('Rechazar vehículos no disponibles (R2)', () => {
  it('[US-14] CA1 Desbloquear B-060 AVERIADO: 409 VEHICULO_NO_DISPONIBLE', async () => {
    const { app, db } = makeTestApp();
    const prestamos = n(db, 'prestamos');
    const res = await request(app).post('/api/vehiculos/B-060/desbloquear').set('X-Usuario-Id', 'u2');
    expect(res.status).toBe(409);
    expect(res.body.code).toBe('VEHICULO_NO_DISPONIBLE');
    expect(estado(db, 'B-060')).toBe('AVERIADO');
    expect(n(db, 'prestamos')).toBe(prestamos);
  });

  it('[US-14] CA2 Reservar B-001 EN_USO por u1: 409 VEHICULO_NO_DISPONIBLE', async () => {
    const { app, db } = makeTestApp();
    enUso(db, 'B-001', 'u1');
    const reservas = n(db, 'reservas');
    const res = await request(app).post('/api/vehiculos/B-001/reservar').set('X-Usuario-Id', 'u2');
    expect(res.status).toBe(409);
    expect(res.body.code).toBe('VEHICULO_NO_DISPONIBLE');
    expect(estado(db, 'B-001')).toBe('EN_USO');
    expect(n(db, 'reservas')).toBe(reservas);
  });

  it('[US-14] CA3 Desbloquear P-002 reservado por u1 con reserva ACTIVA: 201', async () => {
    const { app, db } = makeTestApp();
    reservaActiva(db, 'P-002', 'u1');
    const res = await request(app).post('/api/vehiculos/P-002/desbloquear').set('X-Usuario-Id', 'u1');
    expect(res.status).toBe(201);
    expect(estado(db, 'P-002')).toBe('EN_USO');
  });

  it('[US-14] CA4 Reservar P-002 ya reservado por u1: 409 VEHICULO_NO_DISPONIBLE', async () => {
    const { app, db } = makeTestApp();
    reservaActiva(db, 'P-002', 'u1');
    const reservas = n(db, 'reservas');
    const res = await request(app).post('/api/vehiculos/P-002/reservar').set('X-Usuario-Id', 'u1');
    expect(res.status).toBe(409);
    expect(res.body.code).toBe('VEHICULO_NO_DISPONIBLE');
    expect(estado(db, 'P-002')).toBe('RESERVADO');
    expect(n(db, 'reservas')).toBe(reservas);
  });
});
