import { describe, expect, it } from 'vitest';
import { openDb } from '../db/connection.js';
import { seedDb } from '../db/seed.js';
import { DomainError } from './errors.js';
import { reportarIncidencia, type TipoIncidencia } from './incidencias.js';

const AHORA = new Date('2026-12-01T08:10:00.000Z');

function nuevaDb() {
  const db = openDb(':memory:');
  seedDb(db);
  return db;
}

const total = (db: ReturnType<typeof nuevaDb>) =>
  (db.prepare('SELECT COUNT(*) AS n FROM incidencias').get() as { n: number }).n;

function capturar(fn: () => unknown): unknown {
  try {
    fn();
  } catch (e) {
    return e;
  }
  return undefined;
}

function esCodigo(err: unknown, code: string) {
  expect(err).toBeInstanceOf(DomainError);
  expect((err as DomainError).code).toBe(code);
}

describe('[US-43] semilla (Q-2)', () => {
  it('B-005 es BICI y P-018 es PATINETE', () => {
    const db = nuevaDb();
    const tipo = (id: string) => (db.prepare('SELECT tipo FROM vehiculos WHERE id = ?').get(id) as { tipo: string }).tipo;
    expect(tipo('B-005')).toBe('BICI');
    expect(tipo('P-018')).toBe('PATINETE');
  });
});

describe('[US-43] reportarIncidencia con R2', () => {
  it('BATERIA sobre bici lanza TIPO_NO_APLICABLE y no inserta fila', () => {
    const db = nuevaDb();
    const antes = total(db);
    esCodigo(
      capturar(() => reportarIncidencia(db, AHORA, 'B-005', 'u1', { tipo: 'BATERIA', descripcion: 'Sin batería' })),
      'TIPO_NO_APLICABLE',
    );
    expect(total(db)).toBe(antes);
  });

  it('el mensaje es el propuesto en Q-3', () => {
    const db = nuevaDb();
    const err = capturar(() =>
      reportarIncidencia(db, AHORA, 'B-005', 'u1', { tipo: 'BATERIA', descripcion: 'Sin batería' }),
    ) as DomainError;
    expect(err).toBeInstanceOf(DomainError);
    expect(err.message).toBe('El tipo BATERIA solo se puede reportar sobre un patinete');
  });

  it('BATERIA sobre patinete crea la incidencia', () => {
    const db = nuevaDb();
    const antes = total(db);
    const r = reportarIncidencia(db, AHORA, 'P-018', 'u1', { tipo: 'BATERIA', descripcion: 'Se apaga sola' });
    expect(r.vehiculoId).toBe('P-018');
    expect(r.tipo).toBe('BATERIA');
    expect(total(db)).toBe(antes + 1);
  });

  it.each(['FRENOS', 'PINCHAZO', 'LUCES', 'CADENA', 'OTRO'] as TipoIncidencia[])(
    '%s sobre bici se acepta',
    (tipo) => {
      const db = nuevaDb();
      const r = reportarIncidencia(db, AHORA, 'B-005', 'u1', { tipo, descripcion: 'Descripción válida' });
      expect(r.tipo).toBe(tipo);
      expect(r.vehiculoId).toBe('B-005');
    },
  );

  it('Q-1: vehículo inexistente con BATERIA lanza NO_ENCONTRADO', () => {
    const db = nuevaDb();
    esCodigo(
      capturar(() => reportarIncidencia(db, AHORA, 'B-999', 'u1', { tipo: 'BATERIA', descripcion: 'Sin batería' })),
      'NO_ENCONTRADO',
    );
  });

  it('Q-1: descripción inválida con BATERIA sobre bici lanza DESCRIPCION_INVALIDA', () => {
    const db = nuevaDb();
    const antes = total(db);
    esCodigo(
      capturar(() => reportarIncidencia(db, AHORA, 'B-005', 'u1', { tipo: 'BATERIA', descripcion: 'mal' })),
      'DESCRIPCION_INVALIDA',
    );
    expect(total(db)).toBe(antes);
  });

  it('Q-4: R2 se aplica aunque la bici esté en otro estado (RESERVADO)', () => {
    const db = nuevaDb();
    db.prepare("UPDATE vehiculos SET estado = 'RESERVADO' WHERE id = 'B-005'").run();
    esCodigo(
      capturar(() => reportarIncidencia(db, AHORA, 'B-005', 'u1', { tipo: 'BATERIA', descripcion: 'Sin batería' })),
      'TIPO_NO_APLICABLE',
    );
  });
});
