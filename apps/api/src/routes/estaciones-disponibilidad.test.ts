import request from 'supertest';
import { describe, expect, it } from 'vitest';
import type { Db } from '../db/connection.js';
import { makeTestApp } from '../test/helpers.js';

interface Est {
  id: string; docksLibres: number; bicisDisponibles: number; patinetesDisponibles: number; semaforo: string;
  vehiculos?: { id: string; estado: string }[];
}

const listar = (app: Parameters<typeof request>[0]) => request(app).get('/api/estaciones').set('X-Usuario-Id', 'u1');
const ficha = (app: Parameters<typeof request>[0], id: string) =>
  request(app).get(`/api/estaciones/${id}`).set('X-Usuario-Id', 'u1');
const de = (body: Est[], id: string) => body.find((e) => e.id === id)!;

/** Añade n bicis en la estación con el estado dado (ids B-9xx). */
function anadirBicis(db: Db, estacion: string, n: number, estado: string, desde = 900) {
  const ins = db.prepare('INSERT INTO vehiculos (id, tipo, estacion_id, estado, bateria) VALUES (?, ?, ?, ?, NULL)');
  for (let i = 0; i < n; i++) ins.run(`B-${desde + i}`, 'BICI', estacion, estado);
}

describe('Disponibilidad de estaciones (US-2)', () => {
  it('[US-2] CA1 Cifras de ST-01 en el listado', async () => {
    const { app } = makeTestApp();
    const res = await listar(app);
    expect(res.status).toBe(200);
    const st = de(res.body, 'ST-01');
    expect(st.bicisDisponibles).toBe(10);
    expect(st.patinetesDisponibles).toBe(4);
    expect(st.docksLibres).toBe(2);
  });

  it('[US-2] CA2 Una bici averiada no cuenta como disponible pero ocupa dock', async () => {
    const { app } = makeTestApp();
    const res = await ficha(app, 'ST-08');
    expect(res.status).toBe(200);
    expect(res.body.bicisDisponibles).toBe(4);
    expect(res.body.patinetesDisponibles).toBe(2);
    expect(res.body.docksLibres).toBe(9);
  });

  it('[US-2] CA3 Un vehículo RESERVADO ocupa dock y no es disponible', async () => {
    const { app, db } = makeTestApp();
    db.prepare("UPDATE vehiculos SET estado = 'RESERVADO' WHERE id = 'B-001'").run();
    const res = await ficha(app, 'ST-01');
    expect(res.status).toBe(200);
    expect(res.body.bicisDisponibles).toBe(9);
    expect(res.body.patinetesDisponibles).toBe(4);
    expect(res.body.docksLibres).toBe(2);
  });

  it('[US-2] CA4 Un vehículo EN_USO no ocupa dock', async () => {
    const { app, db } = makeTestApp();
    db.prepare("UPDATE vehiculos SET estado = 'EN_USO', estacion_id = NULL WHERE id = 'B-001'").run();
    const res = await ficha(app, 'ST-01');
    expect(res.status).toBe(200);
    expect(res.body.bicisDisponibles).toBe(9);
    expect(res.body.patinetesDisponibles).toBe(4);
    expect(res.body.docksLibres).toBe(3);
  });

  it('[US-2] CA5 Otras estaciones de la semilla', async () => {
    const { app } = makeTestApp();
    const res = await listar(app);
    expect(res.status).toBe(200);
    expect(de(res.body, 'ST-02').docksLibres).toBe(3);
    const st07 = de(res.body, 'ST-07');
    expect(st07.bicisDisponibles).toBe(5);
    expect(st07.patinetesDisponibles).toBe(1);
    expect(st07.docksLibres).toBe(6);
  });
});

describe('Semáforo de estaciones (US-3)', () => {
  it('[US-3] CA1 Semáforo NORMAL en la semilla', async () => {
    const { app } = makeTestApp();
    const res = await listar(app);
    expect(res.status).toBe(200);
    expect(de(res.body, 'ST-01').semaforo).toBe('NORMAL');
  });

  it('[US-3] CA2 VACIA sin ningún vehículo DISPONIBLE', async () => {
    const { app, db } = makeTestApp();
    db.prepare("UPDATE vehiculos SET estado = 'RESERVADO' WHERE estacion_id = 'ST-07' AND id IN ('B-051','B-052','B-053')").run();
    db.prepare("UPDATE vehiculos SET estado = 'AVERIADO' WHERE estacion_id = 'ST-07' AND id IN ('B-054','B-055','P-018')").run();
    const res = await listar(app);
    expect(res.status).toBe(200);
    const st07 = de(res.body, 'ST-07');
    expect(st07.docksLibres).toBe(6);
    expect(st07.semaforo).toBe('VACIA');
  });

  it('[US-3] CA3 LLENA con docksLibres = 0', async () => {
    const { app, db } = makeTestApp();
    anadirBicis(db, 'ST-04', 3, 'AVERIADO'); // 9 DISPONIBLE + 3 = 12
    const res = await listar(app);
    expect(res.status).toBe(200);
    const st04 = de(res.body, 'ST-04');
    expect(st04.docksLibres).toBe(0);
    expect(st04.semaforo).toBe('LLENA');
  });

  it('[US-3] CA4 Límite: un dock libre es NORMAL', async () => {
    const { app, db } = makeTestApp();
    anadirBicis(db, 'ST-04', 2, 'AVERIADO'); // 9 DISPONIBLE + 2 = 11
    const res = await listar(app);
    expect(res.status).toBe(200);
    const st04 = de(res.body, 'ST-04');
    expect(st04.docksLibres).toBe(1);
    expect(st04.semaforo).toBe('NORMAL');
  });

  it('[US-3] CA5 Doble condición: gana LLENA', async () => {
    const { app, db } = makeTestApp();
    db.prepare("UPDATE vehiculos SET estado = 'AVERIADO' WHERE estacion_id = 'ST-04'").run();
    anadirBicis(db, 'ST-04', 3, 'RESERVADO'); // 9 AVERIADO + 3 = 12, ninguno DISPONIBLE
    const res = await listar(app);
    expect(res.status).toBe(200);
    const st04 = de(res.body, 'ST-04');
    expect(st04.docksLibres).toBe(0);
    expect(st04.semaforo).toBe('LLENA');
  });
});

describe('GET /api/estaciones/:id (US-4)', () => {
  it('[US-4] CA1 Ficha de ST-08 con avería', async () => {
    const { app } = makeTestApp();
    const res = await ficha(app, 'ST-08');
    expect(res.status).toBe(200);
    expect(res.body.bicisDisponibles).toBe(4);
    expect(res.body.patinetesDisponibles).toBe(2);
    expect(res.body.docksLibres).toBe(9);
    const b060 = res.body.vehiculos.find((v: { id: string }) => v.id === 'B-060');
    expect(b060).toBeDefined();
    expect(b060.estado).toBe('AVERIADO');
  });

  it('[US-4] CA2 La ficha incluye todos los vehículos presentes', async () => {
    const { app, db } = makeTestApp();
    db.prepare("UPDATE vehiculos SET estado = 'RESERVADO' WHERE id = 'B-001'").run();
    db.prepare("UPDATE vehiculos SET estado = 'EN_USO', estacion_id = NULL WHERE id = 'B-002'").run();
    const res = await ficha(app, 'ST-01');
    expect(res.status).toBe(200);
    const vs = res.body.vehiculos as { id: string; estado: string }[];
    expect(vs.find((v) => v.id === 'B-001')?.estado).toBe('RESERVADO');
    expect(vs.find((v) => v.id === 'B-002')).toBeUndefined();
  });

  it('[US-4] CA3 Vehículos ordenados por id', async () => {
    const { app } = makeTestApp();
    const res = await ficha(app, 'ST-07');
    expect(res.status).toBe(200);
    expect(res.body.vehiculos.map((v: { id: string }) => v.id)).toEqual([
      'B-051', 'B-052', 'B-053', 'B-054', 'B-055', 'P-018',
    ]);
  });

  it('[US-4] CA4 Estación inactiva', async () => {
    const { app } = makeTestApp();
    const res = await ficha(app, 'ST-09');
    expect(res.status).toBe(404);
    expect(res.body.code).toBe('NO_ENCONTRADO');
  });

  it('[US-4] CA5 Estación inexistente', async () => {
    const { app } = makeTestApp();
    const res = await ficha(app, 'ST-99');
    expect(res.status).toBe(404);
    expect(res.body.code).toBe('NO_ENCONTRADO');
  });
});
