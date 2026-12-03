import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { makeTestApp } from '../test/helpers.js';

/** US-26: la interfaz solo conoce el código público BC-XXXX que devuelve desbloquear. */
describe('[US-26] POST /api/prestamos/:codigo/devolver', () => {
  it('devuelve por código público: 200, FINALIZADO con minutos, y vehículo DISPONIBLE en destino', async () => {
    let t = new Date('2026-12-01T08:10:00.000Z').getTime();
    const { app, db } = makeTestApp({ now: () => new Date(t) });
    const des = await request(app).post('/api/vehiculos/B-001/desbloquear').set('X-Usuario-Id', 'u1');
    expect(des.status).toBe(201);
    t = new Date('2026-12-01T08:50:00.000Z').getTime();
    const res = await request(app).post(`/api/prestamos/${des.body.prestamo.codigo}/devolver`).set('X-Usuario-Id', 'u1').send({ estacionId: 'ST-05' });
    expect(res.status).toBe(200);
    expect(res.body.prestamo).toMatchObject({ codigo: des.body.prestamo.codigo, estado: 'FINALIZADO', minutos: 40, estacionDestinoId: 'ST-05' });
    const fila = db.prepare('SELECT estado FROM prestamos WHERE codigo = ?').get(des.body.prestamo.codigo) as { estado: string };
    expect(fila.estado).toBe('FINALIZADO');
    expect(db.prepare('SELECT estado, estacion_id e FROM vehiculos WHERE id = ?').get('B-001')).toEqual({ estado: 'DISPONIBLE', e: 'ST-05' });
  });

  it('un código inexistente sigue dando 404 NO_ENCONTRADO', async () => {
    const { app } = makeTestApp();
    const res = await request(app).post('/api/prestamos/BC-ZZZZ/devolver').set('X-Usuario-Id', 'u1').send({ estacionId: 'ST-05' });
    expect(res.status).toBe(404);
    expect(res.body.code).toBe('NO_ENCONTRADO');
  });
});
