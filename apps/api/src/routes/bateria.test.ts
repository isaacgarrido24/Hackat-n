import request from 'supertest';
import { describe, expect, it } from 'vitest';
import type { Db } from '../db/connection.js';
import { makeTestApp } from '../test/helpers.js';

const n = (db: Db, tabla: 'reservas' | 'prestamos') =>
  (db.prepare(`SELECT COUNT(*) AS n FROM ${tabla}`).get() as { n: number }).n;
const estado = (db: Db, id: string) =>
  (db.prepare('SELECT estado FROM vehiculos WHERE id = ?').get(id) as { estado: string }).estado;

function reservaActiva(db: Db, id: string, usuario: string) {
  db.prepare("UPDATE vehiculos SET estado = 'RESERVADO' WHERE id = ?").run(id);
  db.prepare(
    "INSERT INTO reservas (id, vehiculo_id, usuario_id, creada_en, expira_en, estado) VALUES (?, ?, ?, ?, ?, 'ACTIVA')",
  ).run(`R-${id}`, id, usuario, '2026-12-01T08:05:00.000Z', '2026-12-01T08:15:00.000Z');
}

describe('Batería mínima del 20 % en patinetes (R5)', () => {
  it('[US-17] CA1 Desbloqueo de P-018 con batería 19 %: 409 BATERIA_INSUFICIENTE sin cambios', async () => {
    const { app, db } = makeTestApp();
    const reservas = n(db, 'reservas');
    const prestamos = n(db, 'prestamos');
    const res = await request(app).post('/api/vehiculos/P-018/desbloquear').set('X-Usuario-Id', 'u1');
    expect(res.status).toBe(409);
    expect(res.body.code).toBe('BATERIA_INSUFICIENTE');
    expect(typeof res.body.message).toBe('string');
    expect(estado(db, 'P-018')).toBe('DISPONIBLE');
    expect(n(db, 'reservas')).toBe(reservas);
    expect(n(db, 'prestamos')).toBe(prestamos);
  });

  it('[US-17] CA2 Desbloqueo de P-017 con batería 20 % exacta: 201', async () => {
    const { app, db } = makeTestApp();
    const antes = n(db, 'prestamos');
    const res = await request(app).post('/api/vehiculos/P-017/desbloquear').set('X-Usuario-Id', 'u1');
    expect(res.status).toBe(201);
    expect(estado(db, 'P-017')).toBe('EN_USO');
    expect(n(db, 'prestamos')).toBe(antes + 1);
  });

  it('[US-17] CA3 Reserva de P-018 con batería 19 %: 409 BATERIA_INSUFICIENTE sin cambios', async () => {
    const { app, db } = makeTestApp();
    const reservas = n(db, 'reservas');
    const prestamos = n(db, 'prestamos');
    const res = await request(app).post('/api/vehiculos/P-018/reservar').set('X-Usuario-Id', 'u1');
    expect(res.status).toBe(409);
    expect(res.body.code).toBe('BATERIA_INSUFICIENTE');
    expect(typeof res.body.message).toBe('string');
    expect(estado(db, 'P-018')).toBe('DISPONIBLE');
    expect(n(db, 'reservas')).toBe(reservas);
    expect(n(db, 'prestamos')).toBe(prestamos);
  });

  it('[US-17] CA4 Una bici con batería nula se desbloquea: B-003 da 201', async () => {
    const { app, db } = makeTestApp();
    const bateria = (db.prepare('SELECT bateria FROM vehiculos WHERE id = ?').get('B-003') as { bateria: number | null }).bateria;
    expect(bateria).toBeNull();
    const antes = n(db, 'prestamos');
    const res = await request(app).post('/api/vehiculos/B-003/desbloquear').set('X-Usuario-Id', 'u1');
    expect(res.status).toBe(201);
    expect(estado(db, 'B-003')).toBe('EN_USO');
    expect(n(db, 'prestamos')).toBe(antes + 1);
  });

  it('[US-17] R2 antes que R5 al desbloquear: P-018 reservado por u1, u2 recibe VEHICULO_NO_DISPONIBLE', async () => {
    const { app, db } = makeTestApp();
    reservaActiva(db, 'P-018', 'u1');
    const reservas = n(db, 'reservas');
    const prestamos = n(db, 'prestamos');
    const res = await request(app).post('/api/vehiculos/P-018/desbloquear').set('X-Usuario-Id', 'u2');
    expect(res.status).toBe(409);
    expect(res.body.code).toBe('VEHICULO_NO_DISPONIBLE');
    expect(estado(db, 'P-018')).toBe('RESERVADO');
    expect(n(db, 'reservas')).toBe(reservas);
    expect(n(db, 'prestamos')).toBe(prestamos);
  });

  it('[US-17] R2 antes que R5 al reservar: P-018 reservado por otro, u2 recibe VEHICULO_NO_DISPONIBLE', async () => {
    const { app, db } = makeTestApp();
    reservaActiva(db, 'P-018', 'u1');
    const reservas = n(db, 'reservas');
    const prestamos = n(db, 'prestamos');
    const res = await request(app).post('/api/vehiculos/P-018/reservar').set('X-Usuario-Id', 'u2');
    expect(res.status).toBe(409);
    expect(res.body.code).toBe('VEHICULO_NO_DISPONIBLE');
    expect(estado(db, 'P-018')).toBe('RESERVADO');
    expect(n(db, 'reservas')).toBe(reservas);
    expect(n(db, 'prestamos')).toBe(prestamos);
  });
});
