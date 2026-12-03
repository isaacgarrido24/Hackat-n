import request from 'supertest';
import { describe, expect, it } from 'vitest';
import type { Db } from '../db/connection.js';
import { makeTestApp } from '../test/helpers.js';

/** Reloj mutable inyectado: sin esperas reales. */
function reloj(inicialIso: string) {
  let t = new Date(inicialIso).getTime();
  return { now: () => new Date(t), set: (iso: string) => { t = new Date(iso).getTime(); } };
}

const bateria = (db: Db, id: string) =>
  (db.prepare('SELECT bateria FROM vehiculos WHERE id = ?').get(id) as { bateria: number | null }).bateria;

/** Desbloquea por la ruta real a las 09:10 Madrid, avanza el reloj y devuelve en ST-05. */
async function viaje(vehiculoId: string, finIso: string) {
  const r = reloj('2026-12-01T08:10:00.000Z'); // 09:10 Madrid
  const { app, db } = makeTestApp({ now: r.now });
  const des = await request(app).post(`/api/vehiculos/${vehiculoId}/desbloquear`).set('X-Usuario-Id', 'u1');
  expect(des.status).toBe(201);
  const id = (db.prepare('SELECT id FROM prestamos WHERE codigo = ?').get(des.body.prestamo.codigo) as { id: string }).id;
  r.set(finIso);
  const res = await request(app).post(`/api/prestamos/${id}/devolver`).set('X-Usuario-Id', 'u1').send({ estacionId: 'ST-05' });
  return { res, db };
}

describe('Batería del patinete al devolver (R11)', () => {
  it('[US-22] CA1 P-017 al 20 % tras 10 min (09:10 a 09:20): batería 17 % en la respuesta y en base de datos', async () => {
    const { res, db } = await viaje('P-017', '2026-12-01T08:20:00.000Z');
    expect(res.status).toBe(200);
    expect(res.body.vehiculo.bateria).toBe(17);
    expect(bateria(db, 'P-017')).toBe(17);
  });

  it('[US-22] CA2 P-017 tras 60 min (09:10 a 10:10): batería 0 %', async () => {
    const { res, db } = await viaje('P-017', '2026-12-01T09:10:00.000Z');
    expect(res.status).toBe(200);
    expect(res.body.vehiculo.bateria).toBe(0);
    expect(bateria(db, 'P-017')).toBe(0);
  });

  it('[US-22] CA3 P-017 tras 120 min (09:10 a 11:10): batería 0 % y no negativa', async () => {
    const { res, db } = await viaje('P-017', '2026-12-01T10:10:00.000Z');
    expect(res.status).toBe(200);
    expect(res.body.vehiculo.bateria).toBe(0);
    expect(bateria(db, 'P-017')).toBe(0);
  });

  it('[US-22] CA4 P-002 al 96 % tras 2 min (09:10 a 09:12): sigue en 96 %', async () => {
    const { res, db } = await viaje('P-002', '2026-12-01T08:12:00.000Z');
    expect(res.status).toBe(200);
    expect(res.body.vehiculo.bateria).toBe(96);
    expect(bateria(db, 'P-002')).toBe(96);
  });

  it('[US-22] CA4 P-002 con 09:10:00 a 09:12:30 son 3 min redondeados y gasta 1 punto (95 %)', async () => {
    const { res, db } = await viaje('P-002', '2026-12-01T08:12:30.000Z');
    expect(res.status).toBe(200);
    expect(res.body.prestamo.minutos).toBe(3);
    expect(res.body.vehiculo.bateria).toBe(95);
    expect(bateria(db, 'P-002')).toBe(95);
  });

  it('[US-22] CA5 B-001 (bici) tras 40 min (09:10 a 09:50): la batería sigue nula', async () => {
    const { res, db } = await viaje('B-001', '2026-12-01T08:50:00.000Z');
    expect(res.status).toBe(200);
    expect(res.body.vehiculo.bateria).toBeNull();
    expect(bateria(db, 'B-001')).toBeNull();
  });
});
