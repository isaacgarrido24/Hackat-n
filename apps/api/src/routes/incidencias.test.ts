import request from 'supertest';
import { describe, expect, it } from 'vitest';
import type { Db } from '../db/connection.js';
import { makeTestApp } from '../test/helpers.js';

const total = (db: Db) => (db.prepare('SELECT COUNT(*) AS n FROM incidencias').get() as { n: number }).n;

describe('Reportar una incidencia sobre un vehículo (US-41)', () => {
  it.each([
    ['PINCHAZO', 'B-003', 'Rueda delantera pinchada'],
    ['FRENOS', 'B-005', 'Freno trasero flojo'],
  ])('[US-41] CA1 %s en %s: 201 con gravedad GRAVE', async (tipo, vehiculo, descripcion) => {
    const { app } = makeTestApp();
    const res = await request(app)
      .post(`/api/vehiculos/${vehiculo}/incidencias`)
      .set('X-Usuario-Id', 'u1')
      .send({ tipo, descripcion });
    expect(res.status).toBe(201);
    expect(res.body.gravedad).toBe('GRAVE');
  });

  it.each([
    ['BATERIA', 'P-018'],
    ['LUCES', 'B-004'],
    ['CADENA', 'B-005'],
    ['OTRO', 'B-006'],
  ])('[US-41] CA2 %s en %s: 201 con gravedad LEVE', async (tipo, vehiculo) => {
    const { app } = makeTestApp();
    const res = await request(app)
      .post(`/api/vehiculos/${vehiculo}/incidencias`)
      .set('X-Usuario-Id', 'u1')
      .send({ tipo, descripcion: 'Descripción válida' });
    expect(res.status).toBe(201);
    expect(res.body.gravedad).toBe('LEVE');
  });

  it('[US-41] CA3 LUCES en B-004 por u1: 201 con todos los campos', async () => {
    const { app, db } = makeTestApp();
    const res = await request(app)
      .post('/api/vehiculos/B-004/incidencias')
      .set('X-Usuario-Id', 'u1')
      .send({ tipo: 'LUCES', descripcion: 'Luz trasera no enciende' });
    expect(res.status).toBe(201);
    expect(res.body.id).toBe('IN-002');
    expect(res.body.vehiculoId).toBe('B-004');
    expect(res.body.usuarioId).toBe('u1');
    expect(res.body.tipo).toBe('LUCES');
    expect(res.body.gravedad).toBe('LEVE');
    expect(res.body.descripcion).toBe('Luz trasera no enciende');
    expect(res.body.estado).toBe('ABIERTA');
    expect(res.body.creadaEn).toBe('2026-12-01T08:10:00.000Z');
    expect(res.body.resueltaEn).toBeNull();
    expect(total(db)).toBe(2);
  });

  it('[US-41] CA4 B-999 inexistente: 404 NO_ENCONTRADO sin incidencia creada', async () => {
    const { app, db } = makeTestApp();
    const antes = total(db);
    const res = await request(app)
      .post('/api/vehiculos/B-999/incidencias')
      .set('X-Usuario-Id', 'u1')
      .send({ tipo: 'LUCES', descripcion: 'Luz trasera no enciende' });
    expect(res.status).toBe(404);
    expect(res.body.code).toBe('NO_ENCONTRADO');
    expect(typeof res.body.message).toBe('string');
    expect(total(db)).toBe(antes);
  });

  it('[US-41] Sin cabecera X-Usuario-Id: 422 VALIDACION', async () => {
    const { app, db } = makeTestApp();
    const antes = total(db);
    const res = await request(app)
      .post('/api/vehiculos/B-004/incidencias')
      .send({ tipo: 'LUCES', descripcion: 'Luz trasera no enciende' });
    expect(res.status).toBe(422);
    expect(res.body.code).toBe('VALIDACION');
    expect(total(db)).toBe(antes);
  });

  it('[US-41] Tipo desconocido: 422 VALIDACION', async () => {
    const { app, db } = makeTestApp();
    const antes = total(db);
    const res = await request(app)
      .post('/api/vehiculos/B-004/incidencias')
      .set('X-Usuario-Id', 'u1')
      .send({ tipo: 'ALARMA', descripcion: 'Descripción válida' });
    expect(res.status).toBe(422);
    expect(res.body.code).toBe('VALIDACION');
    expect(total(db)).toBe(antes);
  });
});
