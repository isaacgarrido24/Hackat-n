import { describe, expect, it } from 'vitest';
import { openDb } from './connection.js';
import { TABLAS } from './schema.js';
import { seedDb } from './seed.js';

const count = (db: ReturnType<typeof openDb>, sql: string) => (db.prepare(sql).get() as { c: number }).c;

describe('esquema', () => {
  it('crea las siete tablas en :memory: con claves foráneas', () => {
    const db = openDb(':memory:');
    const names = (db.prepare("SELECT name FROM sqlite_master WHERE type='table'").all() as { name: string }[]).map((r) => r.name);
    for (const t of TABLAS) expect(names).toContain(t);
    expect(TABLAS).toHaveLength(7);
    const fks = db.prepare("PRAGMA foreign_key_list('prestamos')").all();
    expect(fks.length).toBeGreaterThanOrEqual(3);
  });
});

describe('seed', () => {
  const db = openDb(':memory:');
  seedDb(db);

  it('usuarios y bonos', () => {
    expect(db.prepare('SELECT id, rol FROM usuarios ORDER BY id').all()).toEqual([
      { id: 'u1', rol: 'USUARIO' }, { id: 'u2', rol: 'USUARIO' }, { id: 'u3', rol: 'USUARIO' },
      { id: 'u4', rol: 'OPERARIO' }, { id: 'u5', rol: 'GESTOR' },
    ]);
    expect(count(db, "SELECT COUNT(*) c FROM bonos WHERE usuario_id='u1'")).toBe(0);
    expect(db.prepare("SELECT tipo, desde, hasta FROM bonos WHERE usuario_id='u2'").get())
      .toEqual({ tipo: 'BONO_PLUS', desde: '2026-11-15', hasta: '2026-12-14' });
    expect(db.prepare("SELECT tipo, desde, hasta FROM bonos WHERE usuario_id='u3'").get())
      .toEqual({ tipo: 'BONO_BASICO', desde: '2026-11-01', hasta: '2026-11-30' });
  });

  it('estaciones y flota', () => {
    expect(count(db, 'SELECT COUNT(*) c FROM estaciones')).toBe(9);
    expect(count(db, 'SELECT COUNT(*) c FROM estaciones WHERE activa=1')).toBe(8);
    expect(count(db, 'SELECT COUNT(*) c FROM vehiculos')).toBe(80);
    expect(count(db, "SELECT COUNT(*) c FROM vehiculos WHERE tipo='BICI'")).toBe(60);
    expect(count(db, "SELECT COUNT(*) c FROM vehiculos WHERE tipo='PATINETE'")).toBe(20);
    expect(count(db, 'SELECT SUM(capacidad) c FROM estaciones WHERE activa=1')).toBe(112);
    expect(db.prepare("SELECT capacidad, activa FROM estaciones WHERE id='ST-09'").get()).toEqual({ capacidad: 8, activa: 0 });
    expect(count(db, "SELECT COUNT(*) c FROM vehiculos WHERE estacion_id='ST-09'")).toBe(0);
    expect(count(db, "SELECT COUNT(*) c FROM vehiculos WHERE estacion_id='ST-01' AND tipo='BICI'")).toBe(10);
    expect(count(db, "SELECT COUNT(*) c FROM vehiculos WHERE estacion_id='ST-08'")).toBe(7);
    expect(db.prepare("SELECT id FROM vehiculos WHERE estado<>'DISPONIBLE'").all()).toEqual([{ id: 'B-060' }]);
    expect(db.prepare("SELECT estado FROM vehiculos WHERE id='B-060'").get()).toEqual({ estado: 'AVERIADO' });
  });

  it('baterías', () => {
    const bat = (id: string) => (db.prepare('SELECT bateria b FROM vehiculos WHERE id=?').get(id) as { b: number | null }).b;
    expect([bat('P-001'), bat('P-002'), bat('P-016'), bat('P-017'), bat('P-018'), bat('P-019'), bat('P-020')])
      .toEqual([100, 96, 40, 20, 19, 10, 5]);
    expect(count(db, "SELECT COUNT(*) c FROM vehiculos WHERE tipo='BICI' AND bateria IS NOT NULL")).toBe(0);
  });

  it('préstamos excedidos de u3', () => {
    const rows = db.prepare("SELECT inicio, minutos, bono_aplicado b, excedido e, estado FROM prestamos WHERE usuario_id='u3' ORDER BY inicio").all() as
      { inicio: string; minutos: number; b: string; e: number; estado: string }[];
    expect(rows).toHaveLength(2);
    expect(rows.map((r) => r.inicio.slice(0, 10))).toEqual(['2026-11-02', '2026-11-20']);
    for (const r of rows) expect(r).toMatchObject({ b: 'BASICO', e: 1, estado: 'FINALIZADO' });
    expect(rows.every((r) => r.minutos > 240)).toBe(true);
  });

  it('incidencia de B-060', () => {
    const rows = db.prepare('SELECT * FROM incidencias').all();
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({
      vehiculo_id: 'B-060', usuario_id: 'u2', tipo: 'FRENOS', gravedad: 'GRAVE', estado: 'ABIERTA',
      descripcion: 'Freno trasero sin respuesta',
    });
    expect((rows[0] as { creada_en: string }).creada_en.startsWith('2026-11-29')).toBe(true);
  });

  it('es idempotente', () => {
    const snap = () => ['usuarios', 'estaciones', 'vehiculos', 'reservas', 'prestamos', 'bonos', 'incidencias']
      .map((t) => JSON.stringify(db.prepare(`SELECT * FROM ${t} ORDER BY 1`).all()));
    const antes = snap();
    seedDb(db);
    expect(snap()).toEqual(antes);
  });
});
