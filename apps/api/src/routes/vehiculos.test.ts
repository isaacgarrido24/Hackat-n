import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { makeTestApp } from '../test/helpers.js';

interface V {
  id: string; tipo: string; estacionId: string | null; estado: string;
  bateria: number | null; reservable: boolean; bateriaBaja: boolean;
}

const get = (app: Parameters<typeof request>[0], qs = '') =>
  request(app).get(`/api/vehiculos${qs}`).set('X-Usuario-Id', 'u1');
const ids = (body: V[]) => body.map((v) => v.id);
const rango = (prefijo: string, desde: number, hasta: number) =>
  Array.from({ length: hasta - desde + 1 }, (_, i) => `${prefijo}-${String(desde + i).padStart(3, '0')}`);

describe('GET /api/vehiculos: visibles y orden (US-5, US-9)', () => {
  it('[US-5] CA1 Sin filtros devuelve la flota presente ordenada por id', async () => {
    const { app } = makeTestApp();
    const res = await get(app);
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(80);
    expect(ids(res.body)).toEqual([...rango('B', 1, 60), ...rango('P', 1, 20)]);
  });

  it('[US-5] CA6 Los vehículos de una estación inactiva no se muestran', async () => {
    const { app, db } = makeTestApp();
    db.prepare("INSERT INTO vehiculos (id, tipo, estacion_id, estado, bateria) VALUES ('B-061','BICI','ST-09','DISPONIBLE',NULL)").run();
    const res = await get(app);
    expect(res.status).toBe(200);
    expect(ids(res.body)).not.toContain('B-061');
  });

  it('[US-9] CA1 Los vehículos EN_USO no aparecen', async () => {
    const { app, db } = makeTestApp();
    db.prepare("UPDATE vehiculos SET estado = 'EN_USO', estacion_id = NULL WHERE id = 'B-001'").run();
    const res = await get(app);
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(79);
    expect(ids(res.body)).not.toContain('B-001');
  });

  it('[US-9] CA2 Los vehículos EN_USO no aparecen con soloDisponibles=false', async () => {
    const { app, db } = makeTestApp();
    db.prepare("UPDATE vehiculos SET estado = 'EN_USO', estacion_id = NULL WHERE id = 'B-001'").run();
    const res = await get(app, '?tipo=BICI&soloDisponibles=false');
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(59);
    expect(ids(res.body)).not.toContain('B-001');
  });
});

describe('GET /api/vehiculos: filtros (US-5, US-6)', () => {
  it('[US-5] CA2 Filtro por tipo', async () => {
    const { app } = makeTestApp();
    const res = await get(app, '?tipo=BICI');
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(60);
    expect(res.body.every((v: V) => v.tipo === 'BICI')).toBe(true);
  });

  it('[US-5] CA3 Filtro por estación', async () => {
    const { app } = makeTestApp();
    const res = await get(app, '?estacionId=ST-07');
    expect(res.status).toBe(200);
    expect(ids(res.body)).toEqual([...rango('B', 51, 55), 'P-018']);
  });

  it('[US-5] CA4 soloDisponibles excluye la bici averiada', async () => {
    const { app } = makeTestApp();
    const res = await get(app, '?estacionId=ST-08&soloDisponibles=true');
    expect(res.status).toBe(200);
    expect(ids(res.body)).toEqual([...rango('B', 56, 59), 'P-019', 'P-020']);
    expect(ids(res.body)).not.toContain('B-060');
  });

  it('[US-5] CA5 Combinación con Y', async () => {
    const { app } = makeTestApp();
    const res = await get(app, '?tipo=PATINETE&estacionId=ST-01');
    expect(res.status).toBe(200);
    expect(ids(res.body)).toEqual(['P-001', 'P-002', 'P-003', 'P-004']);
  });

  it('[US-6] CA1 Filtro de batería (ejemplo de la épica)', async () => {
    const { app } = makeTestApp();
    const res = await get(app, '?tipo=PATINETE&bateriaMin=20');
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(17);
    expect(ids(res.body)).toEqual(rango('P', 1, 17));
    for (const x of ['P-018', 'P-019', 'P-020']) expect(ids(res.body)).not.toContain(x);
  });

  it('[US-6] CA2 Límite: 20 % entra, 19 % no', async () => {
    const { app } = makeTestApp();
    const res = await get(app, '?tipo=PATINETE&bateriaMin=20');
    expect(res.status).toBe(200);
    expect(ids(res.body)).toContain('P-017');
    expect(ids(res.body)).not.toContain('P-018');
  });

  it('[US-6] CA3 Bicis con bateriaMin (ejemplo de la épica)', async () => {
    const { app } = makeTestApp();
    const res = await get(app, '?tipo=BICI&bateriaMin=50');
    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });

  it('[US-6] CA4 bateriaMin sin tipo solo devuelve patinetes', async () => {
    const { app } = makeTestApp();
    const res = await get(app, '?bateriaMin=90');
    expect(res.status).toBe(200);
    expect(ids(res.body)).toEqual(['P-001', 'P-002', 'P-003']);
    expect(res.body.some((v: V) => v.tipo === 'BICI')).toBe(false);
  });

  it('[US-6] CA5 bateriaMin combinado con estacionId (Y)', async () => {
    const { app } = makeTestApp();
    const res = await get(app, '?bateriaMin=20&estacionId=ST-07');
    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });
});

describe('GET /api/vehiculos: validación (US-6, US-9)', () => {
  it('[US-6] CA6 bateriaMin fuera de rango', async () => {
    const { app } = makeTestApp();
    const res = await get(app, '?bateriaMin=101');
    expect(res.status).toBe(422);
    expect(res.body.code).toBe('VALIDACION');
  });

  it('[US-9] CA3 Filtrar por una estación inactiva', async () => {
    const { app } = makeTestApp();
    const res = await get(app, '?estacionId=ST-09');
    expect(res.status).toBe(404);
    expect(res.body.code).toBe('NO_ENCONTRADO');
  });

  it('[US-9] CA4 Dos fallos a la vez: estación inactiva y bateriaMin inválido', async () => {
    const { app } = makeTestApp();
    const res = await get(app, '?estacionId=ST-09&bateriaMin=101');
    expect(res.status).toBe(422);
    expect(res.body.code).toBe('VALIDACION');
  });
});

describe('GET /api/vehiculos: batería baja y reservable (US-7)', () => {
  it('[US-7] CA1 P-018 con 19 % es batería baja', async () => {
    const { app } = makeTestApp();
    const res = await get(app, '?tipo=PATINETE&estacionId=ST-07');
    expect(res.status).toBe(200);
    const p = res.body.find((v: V) => v.id === 'P-018');
    expect(p.reservable).toBe(false);
    expect(p.bateriaBaja).toBe(true);
  });

  it('[US-7] CA2 Límite: P-017 con 20 % es reservable', async () => {
    const { app } = makeTestApp();
    const res = await get(app, '?tipo=PATINETE&estacionId=ST-06');
    expect(res.status).toBe(200);
    const p = res.body.find((v: V) => v.id === 'P-017');
    expect(p.reservable).toBe(true);
    expect(p.bateriaBaja).toBe(false);
  });

  it('[US-7] CA3 Batería muy baja también se muestra', async () => {
    const { app } = makeTestApp();
    const res = await get(app, '?tipo=PATINETE&estacionId=ST-08');
    expect(res.status).toBe(200);
    for (const id of ['P-019', 'P-020']) {
      const p = res.body.find((v: V) => v.id === id);
      expect(p).toBeDefined();
      expect(p.reservable).toBe(false);
      expect(p.bateriaBaja).toBe(true);
    }
  });

  it('[US-7] CA4 Una bici DISPONIBLE es reservable y no lleva bateriaBaja', async () => {
    const { app } = makeTestApp();
    const res = await get(app, '?tipo=BICI&estacionId=ST-01');
    expect(res.status).toBe(200);
    const b = res.body.find((v: V) => v.id === 'B-001');
    expect(b.reservable).toBe(true);
    expect(b.bateriaBaja).toBe(false);
  });
});
