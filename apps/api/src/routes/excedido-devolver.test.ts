import request from 'supertest';
import { describe, expect, it } from 'vitest';
import type { Db } from '../db/connection.js';
import { makeTestApp } from '../test/helpers.js';

function reloj(inicialIso: string) {
  let t = new Date(inicialIso).getTime();
  return { now: () => new Date(t), set: (iso: string) => { t = new Date(iso).getTime(); } };
}

const excedidoBd = (db: Db, id: string) =>
  (db.prepare('SELECT excedido FROM prestamos WHERE id = ?').get(id) as { excedido: number }).excedido;

/** Desbloquea por la ruta real a las 09:10 Madrid, opcionalmente marca en BD, y devuelve en ST-05. */
async function viaje(finIso: string, marcado = false) {
  const r = reloj('2026-12-01T08:10:00.000Z');
  const { app, db } = makeTestApp({ now: r.now });
  const des = await request(app).post('/api/vehiculos/B-001/desbloquear').set('X-Usuario-Id', 'u1');
  expect(des.status).toBe(201);
  const id = (db.prepare('SELECT id FROM prestamos WHERE codigo = ?').get(des.body.prestamo.codigo) as { id: string }).id;
  if (marcado) db.prepare('UPDATE prestamos SET excedido = 1 WHERE id = ?').run(id);
  r.set(finIso);
  const res = await request(app).post(`/api/prestamos/${id}/devolver`).set('X-Usuario-Id', 'u1').send({ estacionId: 'ST-05' });
  return { res, db, id };
}

describe('Exceso de 4 h al devolver (R12)', () => {
  it('[US-23] CA1 13:30 con préstamo de 09:10: excedido true, minutos 260 y excesoDesde 13:10 Madrid', async () => {
    const { res, db, id } = await viaje('2026-12-01T12:30:00.000Z');
    expect(res.status).toBe(200);
    expect(res.body.prestamo.excedido).toBe(true);
    expect(res.body.prestamo.minutos).toBe(260);
    expect(res.body.prestamo.excesoDesde).toBe('2026-12-01T13:10:00+01:00');
    expect(excedidoBd(db, id)).toBe(1);
  });

  it('[US-23] CA2 13:10 exacto: no excedido y excesoDesde null', async () => {
    const { res, db, id } = await viaje('2026-12-01T12:10:00.000Z');
    expect(res.status).toBe(200);
    expect(res.body.prestamo.excedido).toBe(false);
    expect(res.body.prestamo.excesoDesde).toBeNull();
    expect(excedidoBd(db, id)).toBe(0);
  });

  it('[US-23] CA3 13:10:01: excedido true con excesoDesde 13:10', async () => {
    const { res, db, id } = await viaje('2026-12-01T12:10:01.000Z');
    expect(res.status).toBe(200);
    expect(res.body.prestamo.excedido).toBe(true);
    expect(res.body.prestamo.excesoDesde).toBe('2026-12-01T13:10:00+01:00');
    expect(excedidoBd(db, id)).toBe(1);
  });

  it('[US-23] CA4 09:50: no excedido y excesoDesde null', async () => {
    const { res, db, id } = await viaje('2026-12-01T08:50:00.000Z');
    expect(res.status).toBe(200);
    expect(res.body.prestamo.excedido).toBe(false);
    expect(res.body.prestamo.excesoDesde).toBeNull();
    expect(excedidoBd(db, id)).toBe(0);
  });

  it('[US-23] CA5 préstamo ya marcado por el mantenimiento (excedido=1) sigue excedido al devolver', async () => {
    const { res, db, id } = await viaje('2026-12-01T12:30:00.000Z', true);
    expect(res.status).toBe(200);
    expect(res.body.prestamo.excedido).toBe(true);
    expect(excedidoBd(db, id)).toBe(1);
  });
});
