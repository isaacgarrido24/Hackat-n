import request from 'supertest';
import { describe, expect, it } from 'vitest';
import type { Db } from '../db/connection.js';
import { makeTestApp } from '../test/helpers.js';

const CODIGO = /^BC-[A-Z0-9]{4}$/;

interface PrestamoRow {
  estacion_destino_id: string | null; fin: string | null; minutos: number | null; estado: string; excedido: number;
}

/** Reloj mutable inyectado: sin esperas reales. */
function reloj(inicialIso: string) {
  let t = new Date(inicialIso).getTime();
  return { now: () => new Date(t), set: (iso: string) => { t = new Date(iso).getTime(); } };
}

/** Préstamo EN_CURSO de un vehículo, insertado con SQL parametrizado. */
function prestamoEnCurso(db: Db, id: string, vehiculoId: string, usuarioId: string, inicioIso: string): void {
  const origen = (db.prepare('SELECT estacion_id AS e FROM vehiculos WHERE id = ?').get(vehiculoId) as { e: string }).e;
  db.prepare("UPDATE vehiculos SET estado = 'EN_USO' WHERE id = ?").run(vehiculoId);
  db.prepare(
    `INSERT INTO prestamos (id, codigo, vehiculo_id, usuario_id, estacion_origen_id, inicio, estado)
     VALUES (?, ?, ?, ?, ?, ?, 'EN_CURSO')`,
  ).run(id, 'BC-T001', vehiculoId, usuarioId, origen, inicioIso);
}

const fila = (db: Db, id: string) => db.prepare('SELECT * FROM prestamos WHERE id = ?').get(id) as PrestamoRow;
const estadoVeh = (db: Db, id: string) =>
  db.prepare('SELECT estado, estacion_id FROM vehiculos WHERE id = ?').get(id) as { estado: string; estacion_id: string | null };

describe('POST /api/prestamos/:id/devolver', () => {
  it('[US-20] CA1 Devolución correcta a las 09:50: 200, B-001 DISPONIBLE en ST-05, 40 min, FINALIZADO', async () => {
    const r = reloj('2026-12-01T08:10:00.000Z'); // 09:10 Madrid
    const { app, db } = makeTestApp({ now: r.now });
    const des = await request(app).post('/api/vehiculos/B-001/desbloquear').set('X-Usuario-Id', 'u1');
    expect(des.status).toBe(201);
    const id = (db.prepare('SELECT id FROM prestamos WHERE codigo = ?').get(des.body.prestamo.codigo) as { id: string }).id;
    r.set('2026-12-01T08:50:00.000Z'); // 09:50 Madrid
    const res = await request(app).post(`/api/prestamos/${id}/devolver`).set('X-Usuario-Id', 'u1').send({ estacionId: 'ST-05' });
    expect(res.status).toBe(200);
    expect(res.body.vehiculo).toMatchObject({ id: 'B-001', estado: 'DISPONIBLE', estacionId: 'ST-05' });
    const p = res.body.prestamo;
    expect(p.codigo).toMatch(CODIGO);
    expect(new Date(p.inicio).toISOString()).toBe('2026-12-01T08:10:00.000Z');
    expect(new Date(p.fin).toISOString()).toBe('2026-12-01T08:50:00.000Z');
    expect(p.minutos).toBe(40);
    expect(p.excedido).toBe(false);
    expect(p.estado).toBe('FINALIZADO');
    expect(p.estacionDestinoId).toBe('ST-05');
    expect(fila(db, id)).toMatchObject({ estado: 'FINALIZADO', estacion_destino_id: 'ST-05', minutos: 40, excedido: 0 });
    expect(estadoVeh(db, 'B-001')).toEqual({ estado: 'DISPONIBLE', estacion_id: 'ST-05' });
  });

  it('[US-20] CA2 Los minutos se redondean hacia arriba: 09:10:00 a 09:50:30 son 41', async () => {
    const r = reloj('2026-12-01T08:50:30.000Z');
    const { app, db } = makeTestApp({ now: r.now });
    prestamoEnCurso(db, 'PR-T1', 'B-001', 'u1', '2026-12-01T08:10:00.000Z');
    const res = await request(app).post('/api/prestamos/PR-T1/devolver').set('X-Usuario-Id', 'u1').send({ estacionId: 'ST-05' });
    expect(res.status).toBe(200);
    expect(res.body.prestamo.minutos).toBe(41);
    expect(fila(db, 'PR-T1').minutos).toBe(41);
  });

  it('[US-20] CA3 Se puede devolver a las 22:30 (fuera de servicio): 200 y FINALIZADO', async () => {
    const r = reloj('2026-12-01T21:30:00.000Z'); // 22:30 Madrid
    const { app, db } = makeTestApp({ now: r.now });
    prestamoEnCurso(db, 'PR-T1', 'B-001', 'u1', '2026-12-01T20:30:00.000Z');
    const res = await request(app).post('/api/prestamos/PR-T1/devolver').set('X-Usuario-Id', 'u1').send({ estacionId: 'ST-05' });
    expect(res.status).toBe(200);
    expect(res.body.prestamo.estado).toBe('FINALIZADO');
    expect(fila(db, 'PR-T1').estado).toBe('FINALIZADO');
  });

  it('[US-20] CA4 Préstamo ya finalizado: 409 PRESTAMO_YA_FINALIZADO y nada cambia', async () => {
    const r = reloj('2026-12-01T08:50:00.000Z');
    const { app, db } = makeTestApp({ now: r.now });
    prestamoEnCurso(db, 'PR-T1', 'B-001', 'u1', '2026-12-01T08:10:00.000Z');
    const primera = await request(app).post('/api/prestamos/PR-T1/devolver').set('X-Usuario-Id', 'u1').send({ estacionId: 'ST-05' });
    expect(primera.status).toBe(200);
    const prestamoAntes = fila(db, 'PR-T1');
    const vehAntes = estadoVeh(db, 'B-001');
    r.set('2026-12-01T09:30:00.000Z');
    const res = await request(app).post('/api/prestamos/PR-T1/devolver').set('X-Usuario-Id', 'u1').send({ estacionId: 'ST-01' });
    expect(res.status).toBe(409);
    expect(res.body.code).toBe('PRESTAMO_YA_FINALIZADO');
    expect(typeof res.body.message).toBe('string');
    expect(estadoVeh(db, 'B-001')).toEqual(vehAntes);
    expect(fila(db, 'PR-T1')).toEqual(prestamoAntes);
  });

  it('[US-20] CA5 Préstamo inexistente: 404 NO_ENCONTRADO con { code, message }', async () => {
    const { app } = makeTestApp();
    const res = await request(app).post('/api/prestamos/no-existe/devolver').set('X-Usuario-Id', 'u1').send({ estacionId: 'ST-05' });
    expect(res.status).toBe(404);
    expect(res.body.code).toBe('NO_ENCONTRADO');
    expect(typeof res.body.message).toBe('string');
  });

  it('[US-20] Sin cabecera X-Usuario-Id: 422 VALIDACION y nada cambia', async () => {
    const { app, db } = makeTestApp();
    prestamoEnCurso(db, 'PR-T1', 'B-001', 'u1', '2026-12-01T08:00:00.000Z');
    const res = await request(app).post('/api/prestamos/PR-T1/devolver').send({ estacionId: 'ST-05' });
    expect(res.status).toBe(422);
    expect(res.body.code).toBe('VALIDACION');
    expect(fila(db, 'PR-T1').estado).toBe('EN_CURSO');
  });

  it('[US-20] Sin estacionId en el cuerpo: 422 VALIDACION y nada cambia', async () => {
    const { app, db } = makeTestApp();
    prestamoEnCurso(db, 'PR-T1', 'B-001', 'u1', '2026-12-01T08:00:00.000Z');
    const res = await request(app).post('/api/prestamos/PR-T1/devolver').set('X-Usuario-Id', 'u1').send({});
    expect(res.status).toBe(422);
    expect(res.body.code).toBe('VALIDACION');
    expect(fila(db, 'PR-T1').estado).toBe('EN_CURSO');
    expect(estadoVeh(db, 'B-001').estado).toBe('EN_USO');
  });
});
