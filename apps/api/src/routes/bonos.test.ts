import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { makeTestApp } from '../test/helpers.js';

function post(app: Parameters<typeof request>[0], id: string, body: unknown, titular?: string) {
  const r = request(app).post(`/api/usuarios/${id}/bonos`);
  if (titular !== undefined) r.set('X-Usuario-Id', titular);
  return r.send(body as object);
}
const filas = (db: ReturnType<typeof makeTestApp>['db'], u: string) =>
  db.prepare('SELECT * FROM bonos WHERE usuario_id = ?').all(u) as Array<Record<string, string>>;

describe('US-37 contratar bono', () => {
  it('[US-37] CA1 contratar un bono empezando hoy', async () => {
    const { app } = makeTestApp();
    const res = await post(app, 'u1', { tipo: 'PLUS', desde: '2026-12-01' }, 'u1');
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ usuarioId: 'u1', tipo: 'PLUS', desde: '2026-12-01', hasta: '2026-12-30' });
    expect(typeof res.body.id).toBe('string');
  });

  it('[US-37] CA2 desde anterior a hoy -> 422 FECHA_NO_PERMITIDA', async () => {
    const { app, db } = makeTestApp();
    const res = await post(app, 'u1', { tipo: 'PLUS', desde: '2026-11-30' }, 'u1');
    expect(res.status).toBe(422);
    expect(res.body.code).toBe('FECHA_NO_PERMITIDA');
    expect(filas(db, 'u1')).toHaveLength(0);
  });

  it('[US-37] CA3 bono solapado con uno vigente -> 409 BONO_YA_ACTIVO', async () => {
    const { app, db } = makeTestApp();
    const res = await post(app, 'u2', { tipo: 'BASICO', desde: '2026-12-10' }, 'u2');
    expect(res.status).toBe(409);
    expect(res.body.code).toBe('BONO_YA_ACTIVO');
    expect(filas(db, 'u2')).toHaveLength(1);
  });

  it('[US-37] CA4 bono que empieza justo después de acabar el anterior', async () => {
    const { app } = makeTestApp();
    const res = await post(app, 'u2', { tipo: 'BASICO', desde: '2026-12-15' }, 'u2');
    expect(res.status).toBe(201);
    expect(res.body.hasta).toBe('2027-01-13');
  });

  it('[US-37] CA5 solo el titular contrata su bono -> 409 NO_ES_TITULAR', async () => {
    const { app, db } = makeTestApp();
    const res = await post(app, 'u2', { tipo: 'BASICO', desde: '2026-12-01' }, 'u1');
    expect(res.status).toBe(409);
    expect(res.body.code).toBe('NO_ES_TITULAR');
    expect(filas(db, 'u2')).toHaveLength(1);
  });

  it('[US-37] CA1 el bono contratado queda guardado en la tabla bonos', async () => {
    const { app, db } = makeTestApp();
    await post(app, 'u1', { tipo: 'PLUS', desde: '2026-12-01' }, 'u1');
    const f = filas(db, 'u1');
    expect(f).toHaveLength(1);
    expect(f[0]).toMatchObject({ desde: '2026-12-01', hasta: '2026-12-30', tipo: 'BONO_PLUS' });
  });

  it('[US-37] CA1 cuerpo con forma inválida -> 422 VALIDACION', async () => {
    const { app } = makeTestApp();
    const res = await post(app, 'u1', { tipo: 'ORO', desde: '2026-12-01' }, 'u1');
    expect(res.status).toBe(422);
    expect(res.body.code).toBe('VALIDACION');
  });

  it('[US-37] CA1 desde con fecha inexistente -> 422 VALIDACION', async () => {
    const { app } = makeTestApp();
    const res = await post(app, 'u1', { tipo: 'PLUS', desde: '2026-02-30' }, 'u1');
    expect(res.status).toBe(422);
    expect(res.body.code).toBe('VALIDACION');
  });

  it.each(['2026-13-01', '2026-12-32', '2026-00-10'])(
    '[US-37] CA1 desde con mes/día fuera de rango %s -> 422 VALIDACION',
    async (desde) => {
      const { app, db } = makeTestApp();
      const res = await post(app, 'u1', { tipo: 'PLUS', desde }, 'u1');
      expect(res.status).toBe(422);
      expect(res.body.code).toBe('VALIDACION');
      expect(filas(db, 'u1')).toHaveLength(0);
    },
  );

  it('[US-37] CA5 forma inválida antes que titular', async () => {
    const { app } = makeTestApp();
    const res = await post(app, 'u2', { tipo: 'ORO', desde: '2026-12-01' }, 'u1');
    expect(res.status).toBe(422);
    expect(res.body.code).toBe('VALIDACION');
  });

  it('[US-37] CA5 titular antes que fecha', async () => {
    const { app } = makeTestApp();
    const res = await post(app, 'u2', { tipo: 'BASICO', desde: '2026-11-30' }, 'u1');
    expect(res.status).toBe(409);
    expect(res.body.code).toBe('NO_ES_TITULAR');
  });

  it('[US-37] CA2 fecha antes que solapamiento', async () => {
    const { app } = makeTestApp();
    const res = await post(app, 'u2', { tipo: 'BASICO', desde: '2026-11-30' }, 'u2');
    expect(res.status).toBe(422);
    expect(res.body.code).toBe('FECHA_NO_PERMITIDA');
  });

  it('[US-37] CA5 sin cabecera X-Usuario-Id -> 409 NO_ES_TITULAR y no crea bono', async () => {
    const { app, db } = makeTestApp();
    const res = await post(app, 'u1', { tipo: 'PLUS', desde: '2026-12-01' });
    expect(res.status).toBe(409);
    expect(res.body.code).toBe('NO_ES_TITULAR');
    expect(filas(db, 'u1')).toHaveLength(0);
  });
});
