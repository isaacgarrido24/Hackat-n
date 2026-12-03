import { describe, expect, it } from 'vitest';
import { openDb } from '../db/connection.js';
import { createSchema } from '../db/schema.js';
import { seedDb } from '../db/seed.js';
import { marcarExcedidos } from './mantenimiento.js';

// Madrid = UTC+1 en diciembre. Inicio 09:10 Madrid = 08:10Z.
function nuevaDb(estado: 'EN_CURSO' | 'FINALIZADO' = 'EN_CURSO') {
  const db = openDb(':memory:');
  createSchema(db);
  seedDb(db);
  db.prepare(
    `INSERT INTO prestamos (id, codigo, vehiculo_id, usuario_id, estacion_origen_id, estacion_destino_id, inicio, fin, minutos, estado)
     VALUES ('PR-M001', 'BC-M001', 'B-001', 'u1', 'ST-01', ?, '2026-12-01T08:10:00.000Z', ?, ?, ?)`,
  ).run(estado === 'FINALIZADO' ? 'ST-01' : null, estado === 'FINALIZADO' ? '2026-12-01T12:00:00.000Z' : null, estado === 'FINALIZADO' ? 230 : null, estado);
  return db;
}
const excedido = (db: ReturnType<typeof nuevaDb>) =>
  (db.prepare("SELECT excedido FROM prestamos WHERE id='PR-M001'").get() as { excedido: number }).excedido;

describe('[US-24] marcarExcedidos', () => {
  it('[US-24] CA1 marca a las 13:30 (inicio 09:10) y devuelve código y excesoDesde 13:10', () => {
    const db = nuevaDb();
    const out = marcarExcedidos(db, new Date('2026-12-01T12:30:00.000Z'));
    expect(out).toEqual([{ codigo: 'BC-M001', excesoDesde: '2026-12-01T13:10:00+01:00' }]);
    expect(excedido(db)).toBe(1);
  });
  it('[US-24] CA2 no marca a las 13:00', () => {
    const db = nuevaDb();
    expect(marcarExcedidos(db, new Date('2026-12-01T12:00:00.000Z'))).toEqual([]);
    expect(excedido(db)).toBe(0);
  });
  it('[US-24] CA3 no marca a las 13:10 exactas', () => {
    const db = nuevaDb();
    expect(marcarExcedidos(db, new Date('2026-12-01T12:10:00.000Z'))).toEqual([]);
    expect(excedido(db)).toBe(0);
  });
  it('[US-24] CA4 una segunda ejecución no vuelve a marcar', () => {
    const db = nuevaDb();
    const now = new Date('2026-12-01T12:30:00.000Z');
    expect(marcarExcedidos(db, now)).toHaveLength(1);
    expect(marcarExcedidos(db, now)).toEqual([]);
    expect(excedido(db)).toBe(1);
  });
  it('[US-24] los préstamos FINALIZADO no se tocan', () => {
    const db = nuevaDb('FINALIZADO');
    expect(marcarExcedidos(db, new Date('2026-12-01T12:30:00.000Z'))).toEqual([]);
    expect(excedido(db)).toBe(0);
  });
});
