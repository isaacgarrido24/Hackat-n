import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { makeTestApp } from '../test/helpers.js';

describe('GET /api/estaciones', () => {
  it('[US-1] CA1 El listado excluye la estación inactiva', async () => {
    const { app } = makeTestApp();
    const res = await request(app).get('/api/estaciones').set('X-Usuario-Id', 'u1');
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(8);
    expect(res.body.map((e: { id: string }) => e.id)).not.toContain('ST-09');
  });

  it('[US-1] CA2 Una estación desactivada desaparece del listado', async () => {
    const { app, db } = makeTestApp();
    db.prepare('UPDATE estaciones SET activa = 0 WHERE id = ?').run('ST-07');
    const res = await request(app).get('/api/estaciones').set('X-Usuario-Id', 'u1');
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(7);
    expect(res.body.map((e: { id: string }) => e.id)).not.toContain('ST-07');
  });

  it('[US-1] CA3 Orden por nombre con collation es-ES', async () => {
    const { app } = makeTestApp();
    const res = await request(app).get('/api/estaciones').set('X-Usuario-Id', 'u1');
    expect(res.status).toBe(200);
    expect(res.body.map((e: { nombre: string }) => e.nombre)).toEqual([
      'Acceso Camino de Vera', 'Ágora', 'Área Deportiva', 'Biblioteca General',
      'CPI', 'ETSA', 'ETSID', 'ETSINF',
    ]);
  });
});
