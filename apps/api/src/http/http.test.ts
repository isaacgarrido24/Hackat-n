import express from 'express';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { DomainError } from '../domain/errors.js';
import { manejadorErrores, noEncontrado } from './errores.js';
import { usuarioMiddleware } from './usuario.js';
import { makeTestApp } from '../test/helpers.js';
import { testClock } from '../clock.js';

describe('plataforma base HTTP', () => {
  it('usuario válido: u1 llega al router (404 de ruta, no 422)', async () => {
    const { app } = makeTestApp();
    const res = await request(app).get('/api/nada').set('X-Usuario-Id', 'u1');
    expect(res.status).toBe(404);
  });

  it('el middleware fija req.usuario con id y rol', async () => {
    const { db } = makeTestApp();
    const app = express();
    app.use('/api', usuarioMiddleware(db), (req, res) => { res.json(req.usuario); });
    const res = await request(app).get('/api/yo').set('X-Usuario-Id', 'u4');
    expect(res.body).toEqual({ id: 'u4', rol: 'OPERARIO' });
  });

  it('u99 -> 422 VALIDACION', async () => {
    const { app } = makeTestApp();
    const res = await request(app).get('/api/x').set('X-Usuario-Id', 'u99');
    expect(res.status).toBe(422);
    expect(res.body.code).toBe('VALIDACION');
    expect(typeof res.body.message).toBe('string');
  });

  it('ruta inexistente bajo /api -> 404 { code, message }', async () => {
    const { app } = makeTestApp();
    const res = await request(app).get('/api/no-existe');
    expect(res.status).toBe(404);
    expect(res.body).toEqual({ code: 'NO_ENCONTRADO', message: expect.any(String) });
  });

  it('DomainError ROL_NO_AUTORIZADO -> 409', async () => {
    const app = express();
    app.get('/api/x', () => { throw new DomainError('ROL_NO_AUTORIZADO', 'no'); });
    app.use(noEncontrado, manejadorErrores);
    const res = await request(app).get('/api/x');
    expect(res.status).toBe(409);
    expect(res.body).toEqual({ code: 'ROL_NO_AUTORIZADO', message: 'no' });
  });

  it('makeTestApp acepta un reloj propio', () => {
    const { app } = makeTestApp({ now: testClock('2026-12-05T10:00:00Z') });
    expect(app).toBeTypeOf('function');
  });
});
