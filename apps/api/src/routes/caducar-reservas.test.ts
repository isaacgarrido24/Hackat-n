import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { testClock } from '../clock.js';
import type { Db } from '../db/connection.js';
import { makeTestApp } from '../test/helpers.js';

// Madrid = UTC+1 en diciembre. Reserva a las 09:10 (08:10Z), expiraEn 09:20 (08:20Z).
const CREADA = '2026-12-01T08:10:00.000Z';
const EXPIRA = '2026-12-01T08:20:00.000Z';
const a = (hhmmss: string) => {
  const [h, m, s = '00'] = hhmmss.split(':');
  return testClock(`2026-12-01T${String(Number(h) - 1).padStart(2, '0')}:${m}:${s}.000Z`);
};

function reservar(db: Db, estado = 'ACTIVA', vehiculoEstado = 'RESERVADO', usuario = 'u1'): void {
  db.prepare('UPDATE vehiculos SET estado = ? WHERE id = ?').run(vehiculoEstado, 'P-002');
  db.prepare(
    'INSERT INTO reservas (id, vehiculo_id, usuario_id, creada_en, expira_en, estado) VALUES (?, ?, ?, ?, ?, ?)',
  ).run('R-P-002', 'P-002', usuario, CREADA, EXPIRA, estado);
}
const reserva = (db: Db) => (db.prepare('SELECT estado FROM reservas WHERE id = ?').get('R-P-002') as { estado: string }).estado;
const vehiculo = (db: Db) => (db.prepare('SELECT estado FROM vehiculos WHERE id = ?').get('P-002') as { estado: string }).estado;
const nPrestamos = (db: Db) => (db.prepare('SELECT COUNT(*) AS n FROM prestamos').get() as { n: number }).n;
const mant = (app: Parameters<typeof request>[0]) => request(app).post('/api/mantenimiento/ejecutar').set('X-Usuario-Id', 'u1');
const desb = (app: Parameters<typeof request>[0], u = 'u1') => request(app).post('/api/vehiculos/P-002/desbloquear').set('X-Usuario-Id', u);

describe('US-18 Caducar reservas (R6)', () => {
  it('[US-18] CA1 A las 09:21 el mantenimiento caduca la reserva y P-002 vuelve a DISPONIBLE', async () => {
    const { app, db } = makeTestApp({ now: a('09:21') });
    reservar(db);
    const res = await mant(app);
    expect(res.status).toBe(200);
    expect(res.body.caducadas).toEqual([{ id: 'R-P-002', vehiculoId: 'P-002', expiraEn: EXPIRA }]);
    expect(res.body.marcados).toEqual([]);
    expect(reserva(db)).toBe('CADUCADA');
    expect(vehiculo(db)).toBe('DISPONIBLE');
  });

  it('[US-18] CA2 A las 09:15 la reserva sigue ACTIVA y P-002 RESERVADO', async () => {
    const { app, db } = makeTestApp({ now: a('09:15') });
    reservar(db);
    const res = await mant(app);
    expect(res.status).toBe(200);
    expect(res.body.caducadas).toEqual([]);
    expect(reserva(db)).toBe('ACTIVA');
    expect(vehiculo(db)).toBe('RESERVADO');
  });

  it('[US-18] CA3 Reserva CADUCADA con P-002 DISPONIBLE: desbloquear da 409 RESERVA_CADUCADA sin cambios', async () => {
    const t = { ahora: a('09:21') };
    const { app, db } = makeTestApp({ now: () => t.ahora() });
    reservar(db);
    await mant(app);
    expect(reserva(db)).toBe('CADUCADA');
    expect(vehiculo(db)).toBe('DISPONIBLE');
    const antes = nPrestamos(db);
    const res = await desb(app);
    expect(res.status).toBe(409);
    expect(res.body.code).toBe('RESERVA_CADUCADA');
    expect(vehiculo(db)).toBe('DISPONIBLE');
    expect(nPrestamos(db)).toBe(antes);
  });

  it('[US-18] CA4 A las 09:21 sin mantenimiento previo: 409 RESERVA_CADUCADA y nada cambia', async () => {
    const { app, db } = makeTestApp({ now: a('09:21') });
    reservar(db);
    const antes = nPrestamos(db);
    const res = await desb(app);
    expect(res.status).toBe(409);
    expect(res.body.code).toBe('RESERVA_CADUCADA');
    expect(reserva(db)).toBe('ACTIVA');
    expect(vehiculo(db)).toBe('RESERVADO');
    expect(nPrestamos(db)).toBe(antes);
  });

  it('[US-18] CA5 A las 09:19:59 el desbloqueo es 201 y la reserva queda CONSUMIDA', async () => {
    const { app, db } = makeTestApp({ now: a('09:19:59') });
    reservar(db);
    const res = await desb(app);
    expect(res.status).toBe(201);
    expect(res.body.vehiculo.estado).toBe('EN_USO');
    expect(reserva(db)).toBe('CONSUMIDA');
    expect(vehiculo(db)).toBe('EN_USO');
  });

  it('[US-18] CA6 A las 09:20:00 exactas el desbloqueo es 409 RESERVA_CADUCADA', async () => {
    const { app, db } = makeTestApp({ now: a('09:20:00') });
    reservar(db);
    const antes = nPrestamos(db);
    const res = await desb(app);
    expect(res.status).toBe(409);
    expect(res.body.code).toBe('RESERVA_CADUCADA');
    expect(reserva(db)).toBe('ACTIVA');
    expect(nPrestamos(db)).toBe(antes);
  });

  it('[US-18] CA6 Sin reserva previa el desbloqueo directo sigue siendo 201', async () => {
    const { app, db } = makeTestApp({ now: a('09:21') });
    const antes = nPrestamos(db);
    const res = await desb(app);
    expect(res.status).toBe(201);
    expect(nPrestamos(db)).toBe(antes + 1);
  });

  it('[US-18] CA6 Una reserva CONSUMIDA anterior no bloquea el desbloqueo directo', async () => {
    const { app, db } = makeTestApp({ now: a('09:21') });
    reservar(db, 'CONSUMIDA', 'DISPONIBLE');
    const res = await desb(app);
    expect(res.status).toBe(201);
    expect(res.body.vehiculo.estado).toBe('EN_USO');
  });

  it('[US-18] CA1 Segunda ejecución del mantenimiento no repite caducadas', async () => {
    const { app, db } = makeTestApp({ now: a('09:21') });
    reservar(db);
    const r1 = await mant(app);
    expect(r1.body.caducadas).toHaveLength(1);
    const r2 = await mant(app);
    expect(r2.status).toBe(200);
    expect(r2.body.caducadas).toEqual([]);
    expect(reserva(db)).toBe('CADUCADA');
    expect(vehiculo(db)).toBe('DISPONIBLE');
  });
});
