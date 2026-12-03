import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { testClock } from '../clock.js';
import type { Db } from '../db/connection.js';
import { makeTestApp } from '../test/helpers.js';

// Madrid en diciembre = UTC+1. Inicio 09:10 Madrid = 08:10Z.
const INICIO = '2026-12-01T08:10:00.000Z';
const h = (hhmm: string) => testClock(`2026-12-01T${String(Number(hhmm.slice(0, 2)) - 1).padStart(2, '0')}:${hhmm.slice(3)}:00.000Z`);

function prestamoEnCurso(db: Db) {
  db.prepare("UPDATE vehiculos SET estado = 'EN_USO' WHERE id = 'B-001'").run();
  db.prepare(
    `INSERT INTO prestamos (id, codigo, vehiculo_id, usuario_id, estacion_origen_id, inicio, estado)
     VALUES ('PR-M001', 'BC-M001', 'B-001', 'u1', 'ST-01', ?, 'EN_CURSO')`,
  ).run(INICIO);
}
const fila = (db: Db) =>
  db.prepare("SELECT estado, excedido, fin, minutos FROM prestamos WHERE id = 'PR-M001'").get() as {
    estado: string; excedido: number; fin: string | null; minutos: number | null;
  };

describe('Mantenimiento: marcar préstamos excedidos (R12)', () => {
  it('[US-24] CA1 A las 13:30 un préstamo EN_CURSO iniciado a las 09:10 sigue EN_CURSO y queda excedido = true', async () => {
    const { app, db } = makeTestApp({ now: h('13:30') });
    prestamoEnCurso(db);
    const res = await request(app).post('/api/mantenimiento/ejecutar').set('X-Usuario-Id', 'u1');
    expect(res.status).toBe(200);
    expect(res.body.marcados).toHaveLength(1);
    expect(res.body.marcados[0].codigo).toBe('BC-M001');
    const f = fila(db);
    expect(f.estado).toBe('EN_CURSO');
    expect(f.excedido).toBe(1);
    expect(f.fin).toBeNull();
    expect(f.minutos).toBeNull();
  });

  it('[US-24] CA2 A las 13:00 el préstamo no se marca: excedido = false', async () => {
    const { app, db } = makeTestApp({ now: h('13:00') });
    prestamoEnCurso(db);
    const res = await request(app).post('/api/mantenimiento/ejecutar').set('X-Usuario-Id', 'u1');
    expect(res.status).toBe(200);
    expect(res.body.marcados).toEqual([]);
    expect(fila(db).excedido).toBe(0);
  });

  it('[US-24] CA3 A las 13:10 exactas (4 h) no se marca: excedido = false', async () => {
    const { app, db } = makeTestApp({ now: h('13:10') });
    prestamoEnCurso(db);
    const res = await request(app).post('/api/mantenimiento/ejecutar').set('X-Usuario-Id', 'u1');
    expect(res.status).toBe(200);
    expect(res.body.marcados).toEqual([]);
    expect(fila(db).excedido).toBe(0);
  });

  it('[US-24] CA4 Segunda ejecución: sigue excedido = true sin efectos adicionales', async () => {
    const { app, db } = makeTestApp({ now: h('13:30') });
    prestamoEnCurso(db);
    const r1 = await request(app).post('/api/mantenimiento/ejecutar').set('X-Usuario-Id', 'u1');
    expect(r1.body.marcados).toHaveLength(1);
    const antes = fila(db);
    const prestamos = (db.prepare('SELECT COUNT(*) AS n FROM prestamos').get() as { n: number }).n;
    const r2 = await request(app).post('/api/mantenimiento/ejecutar').set('X-Usuario-Id', 'u1');
    expect(r2.status).toBe(200);
    expect(r2.body.marcados).toEqual([]);
    expect(fila(db)).toEqual(antes);
    expect(fila(db).excedido).toBe(1);
    expect((db.prepare('SELECT COUNT(*) AS n FROM prestamos').get() as { n: number }).n).toBe(prestamos);
  });

  it('[US-24] CA5 u1 (USUARIO) ejecuta sin ROL_NO_AUTORIZADO y el resultado depende solo del reloj inyectado', async () => {
    let ahora = new Date('2026-12-01T12:00:00.000Z'); // 13:00 Madrid
    const { app, db } = makeTestApp({ now: () => new Date(ahora.getTime()) });
    prestamoEnCurso(db);
    const antes = await request(app).post('/api/mantenimiento/ejecutar').set('X-Usuario-Id', 'u1');
    expect(antes.status).toBe(200);
    expect(antes.body.code).not.toBe('ROL_NO_AUTORIZADO');
    expect(fila(db).excedido).toBe(0);
    ahora = new Date('2026-12-01T12:30:00.000Z'); // 13:30 Madrid
    const despues = await request(app).post('/api/mantenimiento/ejecutar').set('X-Usuario-Id', 'u1');
    expect(despues.status).toBe(200);
    expect(despues.body.code).not.toBe('ROL_NO_AUTORIZADO');
    expect(fila(db).excedido).toBe(1);
  });

  it('[US-24] CA6 El instante de exceso es 13:10 (inicio + 4 h) y no 13:30', async () => {
    const { app, db } = makeTestApp({ now: h('13:30') });
    prestamoEnCurso(db);
    const res = await request(app).post('/api/mantenimiento/ejecutar').set('X-Usuario-Id', 'u1');
    expect(res.status).toBe(200);
    const m = res.body.marcados[0];
    expect(new Date(m.excesoDesde).toISOString()).toBe('2026-12-01T12:10:00.000Z');
    expect(m.excesoDesde).toBe('2026-12-01T13:10:00+01:00');
  });
});
