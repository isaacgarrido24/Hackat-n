import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { testClock } from '../clock.js';
import type { Db } from '../db/connection.js';
import { makeTestApp } from '../test/helpers.js';

// Madrid = UTC+1 en diciembre: 22:05 Madrid = 21:05Z; 10:00 Madrid = 09:00Z.
const A_LAS_2205 = '2026-12-01T21:05:00.000Z';
const A_LAS_1000 = '2026-12-01T09:00:00.000Z';
const bloqueaU3 = { estaBloqueado: (id: string) => id === 'u3' };

const n = (db: Db, tabla: 'reservas' | 'prestamos') =>
  (db.prepare(`SELECT COUNT(*) AS n FROM ${tabla}`).get() as { n: number }).n;
const estado = (db: Db, id: string) =>
  (db.prepare('SELECT estado FROM vehiculos WHERE id = ?').get(id) as { estado: string }).estado;
const estadoReserva = (db: Db, id: string) =>
  (db.prepare('SELECT estado FROM reservas WHERE id = ?').get(id) as { estado: string }).estado;

function averiar(db: Db, id: string) {
  db.prepare('UPDATE vehiculos SET estado = ? WHERE id = ?').run('AVERIADO', id);
}

function prestamoEnCurso(db: Db, id: string, vehiculo: string, usuario: string) {
  db.prepare('UPDATE vehiculos SET estado = ? WHERE id = ?').run('EN_USO', vehiculo);
  db.prepare(
    `INSERT INTO prestamos (id, codigo, vehiculo_id, usuario_id, estacion_origen_id, estacion_destino_id,
       inicio, fin, minutos, estado)
     VALUES (?, ?, ?, ?, 'ST-01', NULL, '2026-12-01T07:00:00.000Z', NULL, NULL, 'EN_CURSO')`,
  ).run(id, `BC-${id.slice(-4).toUpperCase()}`, vehiculo, usuario);
}

function reservaCaducada(db: Db) {
  db.prepare('UPDATE vehiculos SET estado = ? WHERE id = ?').run('DISPONIBLE', 'P-002');
  db.prepare(
    'INSERT INTO reservas (id, vehiculo_id, usuario_id, creada_en, expira_en, estado) VALUES (?, ?, ?, ?, ?, ?)',
  ).run('R-P-002', 'P-002', 'u1', '2026-12-01T08:10:00.000Z', '2026-12-01T08:20:00.000Z', 'CADUCADA');
}

async function esperaError(
  app: Parameters<typeof request>[0],
  accion: 'reservar' | 'desbloquear',
  vehiculo: string,
  usuario: string,
  code: string,
  otro: string,
) {
  const res = await request(app).post(`/api/vehiculos/${vehiculo}/${accion}`).set('X-Usuario-Id', usuario);
  expect(res.status).toBe(409);
  expect(res.body.code).toBe(code);
  expect(res.body.code).not.toBe(otro);
}

describe('US-19 Orden de validaciones R1..R6', () => {
  it('[US-19] CA1 22:05 con B-060 AVERIADO, u2 desbloquea: FUERA_DE_SERVICIO y no VEHICULO_NO_DISPONIBLE', async () => {
    const { app, db } = makeTestApp({ now: testClock(A_LAS_2205) });
    averiar(db, 'B-060');
    const [r, p] = [n(db, 'reservas'), n(db, 'prestamos')];
    await esperaError(app, 'desbloquear', 'B-060', 'u2', 'FUERA_DE_SERVICIO', 'VEHICULO_NO_DISPONIBLE');
    expect(estado(db, 'B-060')).toBe('AVERIADO');
    expect(n(db, 'reservas')).toBe(r);
    expect(n(db, 'prestamos')).toBe(p);
  });

  it('[US-19] CA2 u1 con B-001 EN_CURSO reserva B-060 AVERIADO: VEHICULO_NO_DISPONIBLE y no PRESTAMO_ACTIVO', async () => {
    const { app, db } = makeTestApp({ now: testClock(A_LAS_1000) });
    prestamoEnCurso(db, 'PR-T019', 'B-001', 'u1');
    averiar(db, 'B-060');
    const [r, p] = [n(db, 'reservas'), n(db, 'prestamos')];
    await esperaError(app, 'reservar', 'B-060', 'u1', 'VEHICULO_NO_DISPONIBLE', 'PRESTAMO_ACTIVO');
    expect(estado(db, 'B-060')).toBe('AVERIADO');
    expect(estado(db, 'B-001')).toBe('EN_USO');
    expect(n(db, 'reservas')).toBe(r);
    expect(n(db, 'prestamos')).toBe(p);
  });

  it('[US-19] CA3 u1 con B-001 EN_CURSO desbloquea P-018 (19 %): PRESTAMO_ACTIVO y no BATERIA_INSUFICIENTE', async () => {
    const { app, db } = makeTestApp({ now: testClock(A_LAS_1000) });
    prestamoEnCurso(db, 'PR-T019', 'B-001', 'u1');
    const [r, p] = [n(db, 'reservas'), n(db, 'prestamos')];
    await esperaError(app, 'desbloquear', 'P-018', 'u1', 'PRESTAMO_ACTIVO', 'BATERIA_INSUFICIENTE');
    expect(estado(db, 'P-018')).toBe('DISPONIBLE');
    expect(n(db, 'reservas')).toBe(r);
    expect(n(db, 'prestamos')).toBe(p);
  });

  it('[US-19] CA4 u3 bloqueado desbloquea P-018 (19 %): USUARIO_BLOQUEADO y no BATERIA_INSUFICIENTE', async () => {
    const { app, db } = makeTestApp({ now: testClock(A_LAS_1000), bloqueos: bloqueaU3 });
    const [r, p] = [n(db, 'reservas'), n(db, 'prestamos')];
    await esperaError(app, 'desbloquear', 'P-018', 'u3', 'USUARIO_BLOQUEADO', 'BATERIA_INSUFICIENTE');
    expect(estado(db, 'P-018')).toBe('DISPONIBLE');
    expect(n(db, 'reservas')).toBe(r);
    expect(n(db, 'prestamos')).toBe(p);
  });

  it('[US-19] CA5 reserva CADUCADA de u1 sobre P-002 y B-001 EN_CURSO: PRESTAMO_ACTIVO y no RESERVA_CADUCADA', async () => {
    const { app, db } = makeTestApp({ now: testClock(A_LAS_1000) });
    reservaCaducada(db);
    prestamoEnCurso(db, 'PR-T019', 'B-001', 'u1');
    const [r, p] = [n(db, 'reservas'), n(db, 'prestamos')];
    await esperaError(app, 'desbloquear', 'P-002', 'u1', 'PRESTAMO_ACTIVO', 'RESERVA_CADUCADA');
    expect(estado(db, 'P-002')).toBe('DISPONIBLE');
    expect(estadoReserva(db, 'R-P-002')).toBe('CADUCADA');
    expect(n(db, 'reservas')).toBe(r);
    expect(n(db, 'prestamos')).toBe(p);
  });

  it('[US-19] CA6 reserva CADUCADA de u1 sobre P-002 a las 22:05: FUERA_DE_SERVICIO y no RESERVA_CADUCADA', async () => {
    const { app, db } = makeTestApp({ now: testClock(A_LAS_2205) });
    reservaCaducada(db);
    const [r, p] = [n(db, 'reservas'), n(db, 'prestamos')];
    await esperaError(app, 'desbloquear', 'P-002', 'u1', 'FUERA_DE_SERVICIO', 'RESERVA_CADUCADA');
    expect(estado(db, 'P-002')).toBe('DISPONIBLE');
    expect(estadoReserva(db, 'R-P-002')).toBe('CADUCADA');
    expect(n(db, 'reservas')).toBe(r);
    expect(n(db, 'prestamos')).toBe(p);
  });
});
