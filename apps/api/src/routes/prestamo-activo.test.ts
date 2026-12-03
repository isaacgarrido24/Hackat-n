import request from 'supertest';
import { describe, expect, it } from 'vitest';
import type { Db } from '../db/connection.js';
import { makeTestApp } from '../test/helpers.js';

const n = (db: Db, tabla: 'reservas' | 'prestamos') =>
  (db.prepare(`SELECT COUNT(*) AS n FROM ${tabla}`).get() as { n: number }).n;
const estado = (db: Db, id: string) =>
  (db.prepare('SELECT estado FROM vehiculos WHERE id = ?').get(id) as { estado: string }).estado;

function prestamo(db: Db, id: string, vehiculo: string, usuario: string, est: 'EN_CURSO' | 'FINALIZADO') {
  db.prepare("UPDATE vehiculos SET estado = ? WHERE id = ?").run(est === 'EN_CURSO' ? 'EN_USO' : 'DISPONIBLE', vehiculo);
  const fin = est === 'FINALIZADO' ? '2026-12-01T07:30:00.000Z' : null;
  const minutos = est === 'FINALIZADO' ? 30 : null;
  db.prepare(
    `INSERT INTO prestamos (id, codigo, vehiculo_id, usuario_id, estacion_origen_id, estacion_destino_id,
       inicio, fin, minutos, estado)
     VALUES (?, ?, ?, ?, 'ST-01', ?, '2026-12-01T07:00:00.000Z', ?, ?, ?)`,
  ).run(id, `BC-${id.slice(-4).toUpperCase()}`, vehiculo, usuario, est === 'FINALIZADO' ? 'ST-01' : null, fin, minutos, est);
}

function reservaActiva(db: Db, id: string, usuario: string) {
  db.prepare("UPDATE vehiculos SET estado = 'RESERVADO' WHERE id = ?").run(id);
  db.prepare(
    "INSERT INTO reservas (id, vehiculo_id, usuario_id, creada_en, expira_en, estado) VALUES (?, ?, ?, ?, ?, 'ACTIVA')",
  ).run(`R-${id}`, id, usuario, '2026-12-01T08:05:00.000Z', '2026-12-01T08:15:00.000Z');
}

describe('Una reserva o préstamo en curso por usuario (R4)', () => {
  it('[US-16] CA1 Reservar B-002 con B-001 en préstamo EN_CURSO: 409 PRESTAMO_ACTIVO sin cambios', async () => {
    const { app, db } = makeTestApp();
    prestamo(db, 'PR-T001', 'B-001', 'u1', 'EN_CURSO');
    const reservas = n(db, 'reservas');
    const prestamos = n(db, 'prestamos');
    const res = await request(app).post('/api/vehiculos/B-002/reservar').set('X-Usuario-Id', 'u1');
    expect(res.status).toBe(409);
    expect(res.body.code).toBe('PRESTAMO_ACTIVO');
    expect(typeof res.body.message).toBe('string');
    expect(estado(db, 'B-002')).toBe('DISPONIBLE');
    expect(n(db, 'reservas')).toBe(reservas);
    expect(n(db, 'prestamos')).toBe(prestamos);
  });

  it('[US-16] CA2 Desbloquear B-002 con reserva ACTIVA sobre P-002: 409 PRESTAMO_ACTIVO sin cambios', async () => {
    const { app, db } = makeTestApp();
    reservaActiva(db, 'P-002', 'u1');
    const reservas = n(db, 'reservas');
    const prestamos = n(db, 'prestamos');
    const res = await request(app).post('/api/vehiculos/B-002/desbloquear').set('X-Usuario-Id', 'u1');
    expect(res.status).toBe(409);
    expect(res.body.code).toBe('PRESTAMO_ACTIVO');
    expect(typeof res.body.message).toBe('string');
    expect(estado(db, 'B-002')).toBe('DISPONIBLE');
    expect(estado(db, 'P-002')).toBe('RESERVADO');
    expect(n(db, 'reservas')).toBe(reservas);
    expect(n(db, 'prestamos')).toBe(prestamos);
  });

  it('[US-16] CA3 Tras devolver B-001 (préstamo FINALIZADO), desbloquear B-002 da 201', async () => {
    const { app, db } = makeTestApp();
    prestamo(db, 'PR-T003', 'B-001', 'u1', 'FINALIZADO');
    const antes = n(db, 'prestamos');
    const res = await request(app).post('/api/vehiculos/B-002/desbloquear').set('X-Usuario-Id', 'u1');
    expect(res.status).toBe(201);
    expect(estado(db, 'B-002')).toBe('EN_USO');
    expect(n(db, 'prestamos')).toBe(antes + 1);
  });

  it('[US-16] CA4 u1 con B-001 EN_CURSO no afecta a u2: desbloquear B-002 da 201', async () => {
    const { app, db } = makeTestApp();
    prestamo(db, 'PR-T004', 'B-001', 'u1', 'EN_CURSO');
    const antes = n(db, 'prestamos');
    const res = await request(app).post('/api/vehiculos/B-002/desbloquear').set('X-Usuario-Id', 'u2');
    expect(res.status).toBe(201);
    expect(estado(db, 'B-002')).toBe('EN_USO');
    expect(n(db, 'prestamos')).toBe(antes + 1);
  });

  it('[US-16] CA5 Desbloquear mi propia reserva ACTIVA de P-002 a las 09:15: 201, no PRESTAMO_ACTIVO', async () => {
    const { app, db } = makeTestApp();
    reservaActiva(db, 'P-002', 'u1');
    const res = await request(app).post('/api/vehiculos/P-002/desbloquear').set('X-Usuario-Id', 'u1');
    expect(res.status).toBe(201);
    expect(res.body.code).not.toBe('PRESTAMO_ACTIVO');
    expect(estado(db, 'P-002')).toBe('EN_USO');
  });

  it('[US-16] R2 antes que R4 al desbloquear: P-003 reservado por u2, u1 con préstamo recibe VEHICULO_NO_DISPONIBLE', async () => {
    const { app, db } = makeTestApp();
    prestamo(db, 'PR-T006', 'B-001', 'u1', 'EN_CURSO');
    reservaActiva(db, 'P-003', 'u2');
    const reservas = n(db, 'reservas');
    const prestamos = n(db, 'prestamos');
    const res = await request(app).post('/api/vehiculos/P-003/desbloquear').set('X-Usuario-Id', 'u1');
    expect(res.status).toBe(409);
    expect(res.body.code).toBe('VEHICULO_NO_DISPONIBLE');
    expect(estado(db, 'P-003')).toBe('RESERVADO');
    expect(n(db, 'reservas')).toBe(reservas);
    expect(n(db, 'prestamos')).toBe(prestamos);
  });

  it('[US-16] R2 antes que R4 al reservar: P-003 reservado por u2, u1 con préstamo recibe VEHICULO_NO_DISPONIBLE', async () => {
    const { app, db } = makeTestApp();
    prestamo(db, 'PR-T007', 'B-001', 'u1', 'EN_CURSO');
    reservaActiva(db, 'P-003', 'u2');
    const reservas = n(db, 'reservas');
    const prestamos = n(db, 'prestamos');
    const res = await request(app).post('/api/vehiculos/P-003/reservar').set('X-Usuario-Id', 'u1');
    expect(res.status).toBe(409);
    expect(res.body.code).toBe('VEHICULO_NO_DISPONIBLE');
    expect(estado(db, 'P-003')).toBe('RESERVADO');
    expect(n(db, 'reservas')).toBe(reservas);
    expect(n(db, 'prestamos')).toBe(prestamos);
  });

  it('[US-16] R4 antes que R5: u1 con préstamo EN_CURSO y P-018 al 19 % recibe PRESTAMO_ACTIVO', async () => {
    const { app, db } = makeTestApp();
    prestamo(db, 'PR-T008', 'B-001', 'u1', 'EN_CURSO');
    const reservas = n(db, 'reservas');
    const prestamos = n(db, 'prestamos');
    const res = await request(app).post('/api/vehiculos/P-018/desbloquear').set('X-Usuario-Id', 'u1');
    expect(res.status).toBe(409);
    expect(res.body.code).toBe('PRESTAMO_ACTIVO');
    expect(res.body.code).not.toBe('BATERIA_INSUFICIENTE');
    expect(estado(db, 'P-018')).toBe('DISPONIBLE');
    expect(n(db, 'reservas')).toBe(reservas);
    expect(n(db, 'prestamos')).toBe(prestamos);
  });
});
