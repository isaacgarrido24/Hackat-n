import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { testClock } from '../clock.js';
import type { Db } from '../db/connection.js';
import { makeTestApp } from '../test/helpers.js';

const n = (db: Db, tabla: 'reservas' | 'prestamos') =>
  (db.prepare(`SELECT COUNT(*) AS n FROM ${tabla}`).get() as { n: number }).n;
const estado = (db: Db, id: string) =>
  (db.prepare('SELECT estado FROM vehiculos WHERE id = ?').get(id) as { estado: string }).estado;

function app(iso: string) {
  return makeTestApp({ now: testClock(iso) });
}

async function esperaFuera(
  accion: 'reservar' | 'desbloquear',
  iso: string,
  id = 'B-003',
  usuario = 'u1',
  est = 'DISPONIBLE',
) {
  const { app: a, db } = app(iso);
  const reservas = n(db, 'reservas');
  const prestamos = n(db, 'prestamos');
  const res = await request(a).post(`/api/vehiculos/${id}/${accion}`).set('X-Usuario-Id', usuario);
  expect(res.status).toBe(409);
  expect(res.body.code).toBe('FUERA_DE_SERVICIO');
  expect(typeof res.body.message).toBe('string');
  expect(estado(db, id)).toBe(est);
  expect(n(db, 'reservas')).toBe(reservas);
  expect(n(db, 'prestamos')).toBe(prestamos);
}

describe('Horario de servicio [07:00, 22:00) Europe/Madrid', () => {
  it('[US-13] CA1 Desbloqueo a las 22:05: 409 FUERA_DE_SERVICIO sin cambios', async () => {
    await esperaFuera('desbloquear', '2026-12-01T21:05:00.000Z'); // 22:05 Madrid (invierno)
  });

  it('[US-13] CA2 Reserva a las 06:59: 409 FUERA_DE_SERVICIO, B-003 sigue DISPONIBLE y sin reserva', async () => {
    await esperaFuera('reservar', '2026-12-01T05:59:00.000Z'); // 06:59 Madrid
  });

  it('[US-13] CA3 Reserva a las 07:00: 201', async () => {
    const { app: a, db } = app('2026-12-01T06:00:00.000Z'); // 07:00 Madrid
    const antes = n(db, 'reservas');
    const res = await request(a).post('/api/vehiculos/B-003/reservar').set('X-Usuario-Id', 'u1');
    expect(res.status).toBe(201);
    expect(estado(db, 'B-003')).toBe('RESERVADO');
    expect(n(db, 'reservas')).toBe(antes + 1);
  });

  it('[US-13] CA4 Desbloqueo a las 21:59: 201', async () => {
    const { app: a, db } = app('2026-12-01T20:59:00.000Z'); // 21:59 Madrid
    const antes = n(db, 'prestamos');
    const res = await request(a).post('/api/vehiculos/B-003/desbloquear').set('X-Usuario-Id', 'u1');
    expect(res.status).toBe(201);
    expect(estado(db, 'B-003')).toBe('EN_USO');
    expect(n(db, 'prestamos')).toBe(antes + 1);
  });

  it('[US-13] CA5 Hora local en invierno: 2026-12-01 21:30 Madrid (20:30Z) da 201', async () => {
    const { app: a } = app('2026-12-01T20:30:00.000Z');
    const res = await request(a).post('/api/vehiculos/B-003/desbloquear').set('X-Usuario-Id', 'u1');
    expect(res.status).toBe(201);
  });

  it('[US-13] CA6 A las 22:00:00 exactas: 409 FUERA_DE_SERVICIO sin cambios', async () => {
    await esperaFuera('desbloquear', '2026-12-01T21:00:00.000Z'); // 22:00:00 Madrid
  });

  it('[US-13] Verano: 21:30 locales de julio (19:30Z) da 201', async () => {
    const { app: a } = app('2026-07-01T19:30:00.000Z');
    const res = await request(a).post('/api/vehiculos/B-003/desbloquear').set('X-Usuario-Id', 'u1');
    expect(res.status).toBe(201);
  });

  it('[US-13] Verano: 22:30 locales de julio (20:30Z) da 409 FUERA_DE_SERVICIO sin cambios', async () => {
    await esperaFuera('desbloquear', '2026-07-01T20:30:00.000Z');
  });

  it('[US-13] R1 antes que R2: 22:05 con P-003 reservado por u1, u2 recibe FUERA_DE_SERVICIO y no VEHICULO_NO_DISPONIBLE', async () => {
    const { app: a, db } = app('2026-12-01T21:05:00.000Z');
    db.prepare("UPDATE vehiculos SET estado = 'RESERVADO' WHERE id = 'P-003'").run();
    db.prepare(
      "INSERT INTO reservas (id, vehiculo_id, usuario_id, creada_en, expira_en, estado) VALUES ('R-P-003', 'P-003', 'u1', ?, ?, 'ACTIVA')",
    ).run('2026-12-01T20:55:00.000Z', '2026-12-01T21:05:00.000Z');
    const prestamos = n(db, 'prestamos');
    const res = await request(a).post('/api/vehiculos/P-003/desbloquear').set('X-Usuario-Id', 'u2');
    expect(res.status).toBe(409);
    expect(res.body.code).toBe('FUERA_DE_SERVICIO');
    expect(estado(db, 'P-003')).toBe('RESERVADO');
    expect(n(db, 'prestamos')).toBe(prestamos);
    expect(n(db, 'reservas')).toBe(1);
  });
});
