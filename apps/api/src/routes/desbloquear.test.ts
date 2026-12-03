import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { testClock } from '../clock.js';
import type { Db } from '../db/connection.js';
import { makeTestApp } from '../test/helpers.js';

const CODIGO = /^BC-[A-Z0-9]{4}$/;

interface PrestamoRow {
  codigo: string; vehiculo_id: string; usuario_id: string; estacion_origen_id: string;
  estacion_destino_id: string | null; inicio: string; fin: string | null; minutos: number | null;
  estado: string; excedido: number;
}

const nPrestamos = (db: Db) => (db.prepare('SELECT COUNT(*) AS n FROM prestamos').get() as { n: number }).n;

function reservar(db: Db, vehiculoId: string, usuarioId: string): void {
  db.prepare("UPDATE vehiculos SET estado = 'RESERVADO' WHERE id = ?").run(vehiculoId);
  db.prepare(
    "INSERT INTO reservas (id, vehiculo_id, usuario_id, creada_en, expira_en, estado) VALUES (?, ?, ?, ?, ?, 'ACTIVA')",
  ).run(`R-${vehiculoId}`, vehiculoId, usuarioId, '2026-12-01T08:10:00.000Z', '2026-12-01T08:20:00.000Z');
}

describe('POST /api/vehiculos/:id/desbloquear', () => {
  it('[US-12] CA1 Desbloqueo directo desde DISPONIBLE: 201, EN_USO y préstamo BC-XXXX EN_CURSO desde 09:10', async () => {
    const { app, db } = makeTestApp();
    const origen = (db.prepare('SELECT estacion_id AS e FROM vehiculos WHERE id = ?').get('B-001') as { e: string }).e;
    const res = await request(app).post('/api/vehiculos/B-001/desbloquear').set('X-Usuario-Id', 'u1');
    expect(res.status).toBe(201);
    expect(res.body.vehiculo.id).toBe('B-001');
    expect(res.body.vehiculo.estado).toBe('EN_USO');
    const p = res.body.prestamo;
    expect(p.codigo).toMatch(CODIGO);
    expect(new Date(p.inicio).toISOString()).toBe('2026-12-01T08:10:00.000Z'); // 09:10 Madrid
    expect(p.fin).toBeNull();
    expect(p.minutos).toBeNull();
    expect(p.excedido).toBe(false);
    expect(p.estado).toBe('EN_CURSO');
    expect(p.estacionOrigenId).toBe(origen);
    expect(p.estacionDestinoId).toBeNull();
    const row = db.prepare('SELECT * FROM prestamos WHERE codigo = ?').get(p.codigo) as PrestamoRow;
    expect(row).toMatchObject({
      vehiculo_id: 'B-001', usuario_id: 'u1', estacion_origen_id: origen, estacion_destino_id: null,
      fin: null, minutos: null, estado: 'EN_CURSO', excedido: 0,
    });
    const v = db.prepare('SELECT estado FROM vehiculos WHERE id = ?').get('B-001') as { estado: string };
    expect(v.estado).toBe('EN_USO');
  });

  it('[US-12] CA2 Desbloqueo de mi propia reserva a las 09:15: 201, EN_USO y reserva CONSUMIDA', async () => {
    const { app, db } = makeTestApp({ now: testClock('2026-12-01T08:15:00.000Z') }); // 09:15 Madrid
    reservar(db, 'P-002', 'u1'); // expira 09:20
    const antes = nPrestamos(db);
    const res = await request(app).post('/api/vehiculos/P-002/desbloquear').set('X-Usuario-Id', 'u1');
    expect(res.status).toBe(201);
    expect(res.body.vehiculo.id).toBe('P-002');
    expect(res.body.vehiculo.estado).toBe('EN_USO');
    expect(res.body.prestamo.codigo).toMatch(CODIGO);
    expect(new Date(res.body.prestamo.inicio).toISOString()).toBe('2026-12-01T08:15:00.000Z');
    const r = db.prepare('SELECT estado FROM reservas WHERE vehiculo_id = ?').get('P-002') as { estado: string };
    expect(r.estado).toBe('CONSUMIDA');
    const v = db.prepare('SELECT estado FROM vehiculos WHERE id = ?').get('P-002') as { estado: string };
    expect(v.estado).toBe('EN_USO');
    expect(nPrestamos(db)).toBe(antes + 1);
  });

  it('[US-12] CA3 Reserva ajena: 409 VEHICULO_NO_DISPONIBLE sin cambios de estado ni préstamo', async () => {
    const { app, db } = makeTestApp();
    reservar(db, 'P-003', 'u1');
    const antes = nPrestamos(db);
    const res = await request(app).post('/api/vehiculos/P-003/desbloquear').set('X-Usuario-Id', 'u2');
    expect(res.status).toBe(409);
    expect(res.body.code).toBe('VEHICULO_NO_DISPONIBLE');
    expect(typeof res.body.message).toBe('string');
    const v = db.prepare('SELECT estado FROM vehiculos WHERE id = ?').get('P-003') as { estado: string };
    expect(v.estado).toBe('RESERVADO');
    const r = db.prepare('SELECT usuario_id, estado FROM reservas WHERE vehiculo_id = ?').get('P-003') as {
      usuario_id: string; estado: string;
    };
    expect(r).toEqual({ usuario_id: 'u1', estado: 'ACTIVA' });
    expect(nPrestamos(db)).toBe(antes);
  });

  it('[US-12] CA4 El código es único: distinto de BC-7K3Q existente y con formato BC-[A-Z0-9]{4}', async () => {
    const { app, db } = makeTestApp();
    db.prepare(
      `INSERT INTO prestamos (id, codigo, vehiculo_id, usuario_id, estacion_origen_id, inicio, estado)
       VALUES ('PR-X', 'BC-7K3Q', 'B-002', 'u3', 'ST-01', '2026-11-30T08:00:00.000Z', 'FINALIZADO')`,
    ).run();
    const res = await request(app).post('/api/vehiculos/B-001/desbloquear').set('X-Usuario-Id', 'u1');
    expect(res.status).toBe(201);
    expect(res.body.prestamo.codigo).toMatch(CODIGO);
    expect(res.body.prestamo.codigo).not.toBe('BC-7K3Q');
    const codigos = (db.prepare('SELECT codigo FROM prestamos').all() as { codigo: string }[]).map((c) => c.codigo);
    expect(new Set(codigos).size).toBe(codigos.length);
  });

  it('[US-12] CA5 Vehículo inexistente B-999: 404 con { code, message } y sin préstamo', async () => {
    const { app, db } = makeTestApp();
    const antes = nPrestamos(db);
    const res = await request(app).post('/api/vehiculos/B-999/desbloquear').set('X-Usuario-Id', 'u1');
    expect(res.status).toBe(404);
    expect(res.body.code).toBe('NO_ENCONTRADO');
    expect(typeof res.body.message).toBe('string');
    expect(res.body.message).toContain('B-999');
    expect(nPrestamos(db)).toBe(antes);
  });

  it('[US-12] Sin cabecera X-Usuario-Id: 422 VALIDACION y sin préstamo ni cambio de estado', async () => {
    const { app, db } = makeTestApp();
    const antes = nPrestamos(db);
    const res = await request(app).post('/api/vehiculos/B-001/desbloquear');
    expect(res.status).toBe(422);
    expect(res.body.code).toBe('VALIDACION');
    expect(nPrestamos(db)).toBe(antes);
    const v = db.prepare('SELECT estado FROM vehiculos WHERE id = ?').get('B-001') as { estado: string };
    expect(v.estado).toBe('DISPONIBLE');
  });
});
