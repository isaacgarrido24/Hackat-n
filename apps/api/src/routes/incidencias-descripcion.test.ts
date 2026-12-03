import request from 'supertest';
import { describe, expect, it } from 'vitest';
import type { Db } from '../db/connection.js';
import { makeTestApp } from '../test/helpers.js';

const total = (db: Db) => (db.prepare('SELECT COUNT(*) AS n FROM incidencias').get() as { n: number }).n;

const enviar = (app: Parameters<typeof request>[0], vehiculo: string, cuerpo: object) =>
  request(app).post(`/api/vehiculos/${vehiculo}/incidencias`).set('X-Usuario-Id', 'u1').send(cuerpo);

describe('Validar la descripción de la incidencia (US-42)', () => {
  it('[US-42] CA1 "mal" sobre B-005 con tipo OTRO: 422 DESCRIPCION_INVALIDA sin incidencia creada', async () => {
    const { app, db } = makeTestApp();
    const antes = total(db);
    const res = await enviar(app, 'B-005', { tipo: 'OTRO', descripcion: 'mal' });
    expect(res.status).toBe(422);
    expect(res.body.code).toBe('DESCRIPCION_INVALIDA');
    expect(typeof res.body.message).toBe('string');
    expect(total(db)).toBe(antes);
  });

  it('[US-42] CA2 sin descripcion: 422 DESCRIPCION_INVALIDA (no VALIDACION)', async () => {
    const { app, db } = makeTestApp();
    const antes = total(db);
    const res = await enviar(app, 'B-005', { tipo: 'OTRO' });
    expect(res.status).toBe(422);
    expect(res.body.code).toBe('DESCRIPCION_INVALIDA');
    expect(total(db)).toBe(antes);
  });

  it('[US-42] CA3 "abcd" (4 caracteres): 422 DESCRIPCION_INVALIDA', async () => {
    const { app } = makeTestApp();
    const res = await enviar(app, 'B-005', { tipo: 'OTRO', descripcion: 'abcd' });
    expect(res.status).toBe(422);
    expect(res.body.code).toBe('DESCRIPCION_INVALIDA');
  });

  it('[US-42] CA3 "abcde" (5 caracteres): 201', async () => {
    const { app } = makeTestApp();
    const res = await enviar(app, 'B-005', { tipo: 'OTRO', descripcion: 'abcde' });
    expect(res.status).toBe(201);
    expect(res.body.descripcion).toBe('abcde');
  });

  it('[US-42] CA4 descripción de 200 caracteres: 201', async () => {
    const { app } = makeTestApp();
    const res = await enviar(app, 'B-005', { tipo: 'OTRO', descripcion: 'a'.repeat(200) });
    expect(res.status).toBe(201);
    expect(res.body.descripcion).toHaveLength(200);
  });

  it('[US-42] CA5 descripción de 201 caracteres: 422 DESCRIPCION_INVALIDA y sin incidencia creada', async () => {
    const { app, db } = makeTestApp();
    const antes = total(db);
    const res = await enviar(app, 'B-005', { tipo: 'OTRO', descripcion: 'a'.repeat(201) });
    expect(res.status).toBe(422);
    expect(res.body.code).toBe('DESCRIPCION_INVALIDA');
    expect(total(db)).toBe(antes);
  });

  it('[US-42] descripcion numérica: 422 DESCRIPCION_INVALIDA', async () => {
    const { app, db } = makeTestApp();
    const antes = total(db);
    const res = await enviar(app, 'B-005', { tipo: 'OTRO', descripcion: 12345 });
    expect(res.status).toBe(422);
    expect(res.body.code).toBe('DESCRIPCION_INVALIDA');
    expect(total(db)).toBe(antes);
  });

  it('[US-42] descripcion solo espacios: 422 DESCRIPCION_INVALIDA', async () => {
    const { app, db } = makeTestApp();
    const antes = total(db);
    const res = await enviar(app, 'B-005', { tipo: 'OTRO', descripcion: '        ' });
    expect(res.status).toBe(422);
    expect(res.body.code).toBe('DESCRIPCION_INVALIDA');
    expect(total(db)).toBe(antes);
  });

  it('[US-42] descripcion con espacios alrededor se guarda recortada', async () => {
    const { app } = makeTestApp();
    const res = await enviar(app, 'B-005', { tipo: 'OTRO', descripcion: '  abcde  ' });
    expect(res.status).toBe(201);
    expect(res.body.descripcion).toBe('abcde');
  });

  it('[US-42] B-999 con descripción inválida: 422 DESCRIPCION_INVALIDA y no 404', async () => {
    const { app, db } = makeTestApp();
    const antes = total(db);
    const res = await enviar(app, 'B-999', { tipo: 'OTRO', descripcion: 'mal' });
    expect(res.status).toBe(422);
    expect(res.body.code).toBe('DESCRIPCION_INVALIDA');
    expect(total(db)).toBe(antes);
  });

  it('[US-42] tipo desconocido con descripción inválida: 422 VALIDACION (gana la forma del tipo)', async () => {
    const { app, db } = makeTestApp();
    const antes = total(db);
    const res = await enviar(app, 'B-005', { tipo: 'ALARMA', descripcion: 'mal' });
    expect(res.status).toBe(422);
    expect(res.body.code).toBe('VALIDACION');
    expect(total(db)).toBe(antes);
  });
});
