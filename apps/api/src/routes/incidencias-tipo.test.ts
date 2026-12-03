import request from 'supertest';
import { describe, expect, it } from 'vitest';
import type { Db } from '../db/connection.js';
import { makeTestApp } from '../test/helpers.js';

const total = (db: Db) => (db.prepare('SELECT COUNT(*) AS n FROM incidencias').get() as { n: number }).n;

const enviar = (app: Parameters<typeof request>[0], vehiculo: string, cuerpo: object) =>
  request(app).post(`/api/vehiculos/${vehiculo}/incidencias`).set('X-Usuario-Id', 'u1').send(cuerpo);

describe('BATERIA solo sobre patinetes (US-43)', () => {
  it('[US-43] semilla: B-005 es BICI y P-018 es PATINETE', () => {
    const { db } = makeTestApp();
    const tipo = (id: string) => (db.prepare('SELECT tipo FROM vehiculos WHERE id = ?').get(id) as { tipo: string }).tipo;
    expect(tipo('B-005')).toBe('BICI');
    expect(tipo('P-018')).toBe('PATINETE');
  });

  it('[US-43] CA1 BATERIA "Sin batería" sobre B-005: 422 TIPO_NO_APLICABLE sin incidencia creada', async () => {
    const { app, db } = makeTestApp();
    const antes = total(db);
    const res = await enviar(app, 'B-005', { tipo: 'BATERIA', descripcion: 'Sin batería' });
    expect(res.status).toBe(422);
    expect(res.body.code).toBe('TIPO_NO_APLICABLE');
    expect(typeof res.body.message).toBe('string');
    expect(total(db)).toBe(antes);
  });

  it('[US-43] CA2 BATERIA "Se apaga sola" sobre P-018: 201', async () => {
    const { app, db } = makeTestApp();
    const antes = total(db);
    const res = await enviar(app, 'P-018', { tipo: 'BATERIA', descripcion: 'Se apaga sola' });
    expect(res.status).toBe(201);
    expect(res.body.tipo).toBe('BATERIA');
    expect(res.body.vehiculoId).toBe('P-018');
    expect(total(db)).toBe(antes + 1);
  });

  it('[US-43] CA3 CADENA "Cadena suelta" sobre B-005: 201', async () => {
    const { app, db } = makeTestApp();
    const antes = total(db);
    const res = await enviar(app, 'B-005', { tipo: 'CADENA', descripcion: 'Cadena suelta' });
    expect(res.status).toBe(201);
    expect(res.body.tipo).toBe('CADENA');
    expect(total(db)).toBe(antes + 1);
  });

  it.each(['FRENOS', 'PINCHAZO', 'LUCES', 'OTRO'])('[US-43] CA3 %s sobre B-005: 201', async (tipo) => {
    const { app } = makeTestApp();
    const res = await enviar(app, 'B-005', { tipo, descripcion: 'Descripción válida' });
    expect(res.status).toBe(201);
    expect(res.body.tipo).toBe(tipo);
  });

  it('[US-43] Q-1 B-999 con BATERIA: 404 NO_ENCONTRADO', async () => {
    const { app, db } = makeTestApp();
    const antes = total(db);
    const res = await enviar(app, 'B-999', { tipo: 'BATERIA', descripcion: 'Sin batería' });
    expect(res.status).toBe(404);
    expect(res.body.code).toBe('NO_ENCONTRADO');
    expect(total(db)).toBe(antes);
  });

  it('[US-43] Q-1 BATERIA sobre B-005 con descripción inválida: 422 DESCRIPCION_INVALIDA', async () => {
    const { app, db } = makeTestApp();
    const antes = total(db);
    const res = await enviar(app, 'B-005', { tipo: 'BATERIA', descripcion: 'mal' });
    expect(res.status).toBe(422);
    expect(res.body.code).toBe('DESCRIPCION_INVALIDA');
    expect(total(db)).toBe(antes);
  });

  it('[US-43] Q-1 tipo desconocido sobre B-005: 422 VALIDACION', async () => {
    const { app, db } = makeTestApp();
    const antes = total(db);
    const res = await enviar(app, 'B-005', { tipo: 'ALARMA', descripcion: 'Descripción válida' });
    expect(res.status).toBe(422);
    expect(res.body.code).toBe('VALIDACION');
    expect(total(db)).toBe(antes);
  });
});
