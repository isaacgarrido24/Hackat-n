import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { DEFAULT_TEST_NOW, testClock } from '../clock.js';
import type { Db } from '../db/connection.js';
import { makeTestApp } from '../test/helpers.js';

const n = (db: Db, tabla: 'reservas' | 'prestamos') =>
  (db.prepare(`SELECT COUNT(*) AS n FROM ${tabla}`).get() as { n: number }).n;
const estado = (db: Db, id: string) =>
  (db.prepare('SELECT estado FROM vehiculos WHERE id = ?').get(id) as { estado: string }).estado;
const bloqueaU3 = { estaBloqueado: (id: string) => id === 'u3' };

function prestamoEnCurso(db: Db, id: string, vehiculo: string, usuario: string) {
  db.prepare("UPDATE vehiculos SET estado = 'EN_USO' WHERE id = ?").run(vehiculo);
  db.prepare(
    `INSERT INTO prestamos (id, codigo, vehiculo_id, usuario_id, estacion_origen_id, estacion_destino_id,
       inicio, fin, minutos, estado)
     VALUES (?, ?, ?, ?, 'ST-01', NULL, '2026-12-01T07:00:00.000Z', NULL, NULL, 'EN_CURSO')`,
  ).run(id, `BC-${id.slice(-4).toUpperCase()}`, vehiculo, usuario);
}

function reservaActiva(db: Db, id: string, usuario: string) {
  db.prepare("UPDATE vehiculos SET estado = 'RESERVADO' WHERE id = ?").run(id);
  db.prepare(
    "INSERT INTO reservas (id, vehiculo_id, usuario_id, creada_en, expira_en, estado) VALUES (?, ?, ?, ?, ?, 'ACTIVA')",
  ).run(`R-${id}`, id, usuario, '2026-12-01T08:05:00.000Z', '2026-12-01T08:15:00.000Z');
}

describe('Usuario bloqueado (R3)', () => {
  it('[US-15] CA1 u3 bloqueado reserva B-004: 409 USUARIO_BLOQUEADO sin cambios', async () => {
    const { app, db } = makeTestApp({ bloqueos: bloqueaU3 });
    const reservas = n(db, 'reservas');
    const prestamos = n(db, 'prestamos');
    const res = await request(app).post('/api/vehiculos/B-004/reservar').set('X-Usuario-Id', 'u3');
    expect(res.status).toBe(409);
    expect(res.body.code).toBe('USUARIO_BLOQUEADO');
    expect(typeof res.body.message).toBe('string');
    expect(res.body.message.length).toBeGreaterThan(0);
    expect(estado(db, 'B-004')).toBe('DISPONIBLE');
    expect(n(db, 'reservas')).toBe(reservas);
    expect(n(db, 'prestamos')).toBe(prestamos);
  });

  it('[US-15] CA2 u3 bloqueado desbloquea B-004: 409 USUARIO_BLOQUEADO sin cambios', async () => {
    const { app, db } = makeTestApp({ bloqueos: bloqueaU3 });
    const reservas = n(db, 'reservas');
    const prestamos = n(db, 'prestamos');
    const res = await request(app).post('/api/vehiculos/B-004/desbloquear').set('X-Usuario-Id', 'u3');
    expect(res.status).toBe(409);
    expect(res.body.code).toBe('USUARIO_BLOQUEADO');
    expect(typeof res.body.message).toBe('string');
    expect(estado(db, 'B-004')).toBe('DISPONIBLE');
    expect(n(db, 'reservas')).toBe(reservas);
    expect(n(db, 'prestamos')).toBe(prestamos);
  });

  it('[US-15] CA3 sin implementación inyectada (por defecto) u1 reserva B-004: 201', async () => {
    const { app, db } = makeTestApp();
    const antes = n(db, 'reservas');
    const res = await request(app).post('/api/vehiculos/B-004/reservar').set('X-Usuario-Id', 'u1');
    expect(res.status).toBe(201);
    expect(n(db, 'reservas')).toBe(antes + 1);
  });

  it('[US-15] un usuario no bloqueado no se ve afectado: u3 bloqueado, u1 reserva B-004: 201', async () => {
    const { app, db } = makeTestApp({ bloqueos: bloqueaU3 });
    const antes = n(db, 'reservas');
    const res = await request(app).post('/api/vehiculos/B-004/reservar').set('X-Usuario-Id', 'u1');
    expect(res.status).toBe(201);
    expect(estado(db, 'B-004')).toBe('RESERVADO');
    expect(n(db, 'reservas')).toBe(antes + 1);
  });

  it('[US-15] el puerto recibe el usuario y el instante actual del reloj inyectado', async () => {
    const llamadas: Array<[string, Date]> = [];
    const bloqueos = {
      estaBloqueado: (id: string, ahora: Date) => {
        llamadas.push([id, ahora]);
        return false;
      },
    };
    const { app } = makeTestApp({ now: testClock(), bloqueos });
    const res = await request(app).post('/api/vehiculos/B-004/reservar').set('X-Usuario-Id', 'u1');
    expect(res.status).toBe(201);
    expect(llamadas.length).toBeGreaterThan(0);
    expect(llamadas[0]![0]).toBe('u1');
    expect(llamadas[0]![1].getTime()).toBe(DEFAULT_TEST_NOW.getTime());
  });

  it('[US-15] R2 antes que R3: P-003 reservado por u2, u3 bloqueado recibe VEHICULO_NO_DISPONIBLE', async () => {
    const { app, db } = makeTestApp({ bloqueos: bloqueaU3 });
    reservaActiva(db, 'P-003', 'u2');
    const reservas = n(db, 'reservas');
    const prestamos = n(db, 'prestamos');
    const res = await request(app).post('/api/vehiculos/P-003/desbloquear').set('X-Usuario-Id', 'u3');
    expect(res.status).toBe(409);
    expect(res.body.code).toBe('VEHICULO_NO_DISPONIBLE');
    expect(res.body.code).not.toBe('USUARIO_BLOQUEADO');
    expect(estado(db, 'P-003')).toBe('RESERVADO');
    expect(n(db, 'reservas')).toBe(reservas);
    expect(n(db, 'prestamos')).toBe(prestamos);
  });

  it('[US-15] R3 antes que R4: u3 bloqueado con préstamo EN_CURSO recibe USUARIO_BLOQUEADO', async () => {
    const { app, db } = makeTestApp({ bloqueos: bloqueaU3 });
    prestamoEnCurso(db, 'PR-T015', 'B-001', 'u3');
    const reservas = n(db, 'reservas');
    const prestamos = n(db, 'prestamos');
    const res = await request(app).post('/api/vehiculos/B-004/reservar').set('X-Usuario-Id', 'u3');
    expect(res.status).toBe(409);
    expect(res.body.code).toBe('USUARIO_BLOQUEADO');
    expect(res.body.code).not.toBe('PRESTAMO_ACTIVO');
    expect(estado(db, 'B-004')).toBe('DISPONIBLE');
    expect(n(db, 'reservas')).toBe(reservas);
    expect(n(db, 'prestamos')).toBe(prestamos);
  });

  it('[US-15] R3 antes que R5: u3 bloqueado y P-018 al 19 % recibe USUARIO_BLOQUEADO', async () => {
    const { app, db } = makeTestApp({ bloqueos: bloqueaU3 });
    const reservas = n(db, 'reservas');
    const prestamos = n(db, 'prestamos');
    const res = await request(app).post('/api/vehiculos/P-018/desbloquear').set('X-Usuario-Id', 'u3');
    expect(res.status).toBe(409);
    expect(res.body.code).toBe('USUARIO_BLOQUEADO');
    expect(res.body.code).not.toBe('BATERIA_INSUFICIENTE');
    expect(estado(db, 'P-018')).toBe('DISPONIBLE');
    expect(n(db, 'reservas')).toBe(reservas);
    expect(n(db, 'prestamos')).toBe(prestamos);
  });
});
