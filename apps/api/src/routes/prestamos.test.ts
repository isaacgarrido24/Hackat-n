import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { makeTestApp } from '../test/helpers.js';

interface ReservaRow { vehiculo_id: string; usuario_id: string; creada_en: string; expira_en: string; estado: string }

describe('POST /api/vehiculos/:id/reservar', () => {
  it('[US-11] CA1 Reserva de un patinete disponible: 201, vehículo RESERVADO y reserva ACTIVA 09:10-09:20', async () => {
    const { app, db } = makeTestApp();
    const res = await request(app).post('/api/vehiculos/P-002/reservar').set('X-Usuario-Id', 'u1');
    expect(res.status).toBe(201);
    expect(res.body.vehiculo.id).toBe('P-002');
    expect(res.body.vehiculo.estado).toBe('RESERVADO');
    const rows = db.prepare('SELECT * FROM reservas WHERE vehiculo_id = ?').all('P-002') as ReservaRow[];
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({ usuario_id: 'u1', estado: 'ACTIVA' });
    // 09:10 Europe/Madrid = 08:10Z
    expect(new Date(rows[0]!.creada_en).toISOString()).toBe('2026-12-01T08:10:00.000Z');
    expect(new Date(rows[0]!.expira_en).toISOString()).toBe('2026-12-01T08:20:00.000Z');
    const v = db.prepare('SELECT estado FROM vehiculos WHERE id = ?').get('P-002') as { estado: string };
    expect(v.estado).toBe('RESERVADO');
  });

  it('[US-11] CA1 expiraEn = creadaEn + 10 min (09:10 -> 09:20) en la respuesta', async () => {
    const { app } = makeTestApp();
    const res = await request(app).post('/api/vehiculos/P-002/reservar').set('X-Usuario-Id', 'u1');
    expect(res.status).toBe(201);
    const { creadaEn, expiraEn } = res.body.reserva;
    expect(new Date(creadaEn).toISOString()).toBe('2026-12-01T08:10:00.000Z');
    expect(new Date(expiraEn).toISOString()).toBe('2026-12-01T08:20:00.000Z');
    expect(res.body.reserva.estado).toBe('ACTIVA');
  });

  it('[US-11] CA2 Vehículo ya reservado por otro: 409 VEHICULO_NO_DISPONIBLE sin cambios', async () => {
    const { app, db } = makeTestApp();
    const r1 = await request(app).post('/api/vehiculos/P-002/reservar').set('X-Usuario-Id', 'u1');
    expect(r1.status).toBe(201);
    const res = await request(app).post('/api/vehiculos/P-002/reservar').set('X-Usuario-Id', 'u2');
    expect(res.status).toBe(409);
    expect(res.body.code).toBe('VEHICULO_NO_DISPONIBLE');
    expect(typeof res.body.message).toBe('string');
    const rows = db.prepare('SELECT * FROM reservas WHERE vehiculo_id = ?').all('P-002') as ReservaRow[];
    expect(rows).toHaveLength(1);
    expect(rows[0]!.usuario_id).toBe('u1');
    const v = db.prepare('SELECT estado FROM vehiculos WHERE id = ?').get('P-002') as { estado: string };
    expect(v.estado).toBe('RESERVADO');
  });

  it('[US-11] CA3 Vehículo inexistente: 404 con { code, message } y sin reserva', async () => {
    const { app, db } = makeTestApp();
    const res = await request(app).post('/api/vehiculos/B-999/reservar').set('X-Usuario-Id', 'u1');
    expect(res.status).toBe(404);
    expect(typeof res.body.code).toBe('string');
    expect(typeof res.body.message).toBe('string');
    // Distingue el 404 del endpoint del 404 genérico de ruta no montada ('Recurso no encontrado').
    expect(res.body.message).toContain('B-999');
    const n = db.prepare('SELECT COUNT(*) AS n FROM reservas').get() as { n: number };
    expect(n.n).toBe(0);
  });

  it('[US-11] Sin cabecera X-Usuario-Id: 422 VALIDACION y sin reserva', async () => {
    const { app, db } = makeTestApp();
    const res = await request(app).post('/api/vehiculos/P-002/reservar');
    expect(res.status).toBe(422);
    expect(res.body.code).toBe('VALIDACION');
    const n = db.prepare('SELECT COUNT(*) AS n FROM reservas').get() as { n: number };
    expect(n.n).toBe(0);
  });
});
