import { describe, expect, it } from 'vitest';
import { openDb } from '../db/connection.js';
import { seedDb } from '../db/seed.js';
import { DomainError } from './errors.js';
import * as inc from './incidencias.js';

const AHORA = new Date('2026-12-01T08:10:00.000Z'); // 09:10 Madrid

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

function esInvalida(err: unknown) {
  expect(err).toBeInstanceOf(DomainError);
  expect((err as DomainError).code).toBe('DESCRIPCION_INVALIDA');
}

// validarDescripcion aún no existe: se accede vía el módulo para que el test falle por aserción.
const validar = (v: unknown) => (inc as unknown as { validarDescripcion: (x: unknown) => string }).validarDescripcion(v);

describe('[US-42] validarDescripcion', () => {
  it('expone los límites 5 y 200', () => {
    const m = inc as unknown as { DESCRIPCION_MIN?: number; DESCRIPCION_MAX?: number };
    expect(m.DESCRIPCION_MIN).toBe(5);
    expect(m.DESCRIPCION_MAX).toBe(200);
  });

  it.each([
    ['ausente (undefined)', undefined],
    ['null', null],
    ['número', 12345],
    ['objeto', { a: 1 }],
    ['lista', ['abcde']],
    ['cadena vacía', ''],
    ['solo espacios', '          '],
    ['4 caracteres', 'abcd'],
    ['201 caracteres', 'a'.repeat(201)],
  ])('%s lanza DESCRIPCION_INVALIDA', (_n, valor) => {
    esInvalida(capturar(() => validar(valor)));
  });

  it('el mensaje es el propuesto en Q-5', () => {
    const err = capturar(() => validar('mal')) as DomainError;
    expect(err).toBeInstanceOf(DomainError);
    expect(err.message).toBe('La descripción es obligatoria y debe tener entre 5 y 200 caracteres');
  });

  it.each([
    ['5 caracteres', 'abcde'],
    ['200 caracteres', 'a'.repeat(200)],
  ])('%s devuelve la descripción', (_n, valor) => {
    expect(validar(valor)).toBe(valor);
  });

  it('recorta espacios: "  abcde  " devuelve "abcde"', () => {
    expect(validar('  abcde  ')).toBe('abcde');
  });

  it('"  abcd  " cuenta 4 tras recortar y se rechaza', () => {
    esInvalida(capturar(() => validar('  abcd  ')));
  });

  it('200 caracteres rodeados de espacios son válidos (se cuenta tras recortar)', () => {
    expect(validar(` ${'a'.repeat(200)} `)).toBe('a'.repeat(200));
  });

  it('un emoji cuenta como un carácter: 4 emojis se rechazan y 5 se aceptan', () => {
    esInvalida(capturar(() => validar('😀'.repeat(4))));
    expect(validar('😀'.repeat(5))).toBe('😀'.repeat(5));
  });

  it('200 emojis se aceptan y 201 se rechazan', () => {
    expect(validar('😀'.repeat(200))).toBe('😀'.repeat(200));
    esInvalida(capturar(() => validar('😀'.repeat(201))));
  });
});

describe('[US-42] reportarIncidencia con R1', () => {
  it('guarda y devuelve la descripción recortada', () => {
    const db = nuevaDb();
    const r = inc.reportarIncidencia(db, AHORA, 'B-005', 'u1', { tipo: 'OTRO', descripcion: '  abcde  ' });
    expect(r.descripcion).toBe('abcde');
    const fila = db.prepare('SELECT descripcion FROM incidencias WHERE id = ?').get(r.id) as { descripcion: string };
    expect(fila.descripcion).toBe('abcde');
  });

  it.each([
    ['ausente', undefined],
    ['null', null],
    ['número', 12345],
    ['solo espacios', '     '],
    ['4 caracteres', 'abcd'],
    ['201 caracteres', 'a'.repeat(201)],
  ])('descripción %s lanza DESCRIPCION_INVALIDA y no inserta ninguna fila', (_n, descripcion) => {
    const db = nuevaDb();
    const antes = total(db);
    esInvalida(
      capturar(() => inc.reportarIncidencia(db, AHORA, 'B-005', 'u1', { tipo: 'OTRO', descripcion } as never)),
    );
    expect(total(db)).toBe(antes);
  });

  it('vehículo inexistente + descripción inválida lanza DESCRIPCION_INVALIDA, no NO_ENCONTRADO', () => {
    const db = nuevaDb();
    const antes = total(db);
    esInvalida(capturar(() => inc.reportarIncidencia(db, AHORA, 'B-999', 'u1', { tipo: 'OTRO', descripcion: 'mal' })));
    expect(total(db)).toBe(antes);
  });

  it('vehículo inexistente + descripción válida sigue lanzando NO_ENCONTRADO', () => {
    const db = nuevaDb();
    const err = capturar(() => inc.reportarIncidencia(db, AHORA, 'B-999', 'u1', { tipo: 'OTRO', descripcion: 'abcde' }));
    expect(err).toBeInstanceOf(DomainError);
    expect((err as DomainError).code).toBe('NO_ENCONTRADO');
  });
});
