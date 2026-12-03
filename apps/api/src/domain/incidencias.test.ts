import { describe, expect, it } from 'vitest';
import { openDb } from '../db/connection.js';
import { seedDb } from '../db/seed.js';
import { DomainError } from './errors.js';
import { TIPOS_INCIDENCIA, gravedadDeTipo, reportarIncidencia } from './incidencias.js';

const AHORA = new Date('2026-12-01T08:10:00.000Z'); // 09:10 Madrid

function nuevaDb() {
  const db = openDb(':memory:');
  seedDb(db);
  return db;
}

describe('[US-41] gravedad derivada del tipo', () => {
  it('TIPOS_INCIDENCIA contiene los seis tipos', () => {
    expect([...TIPOS_INCIDENCIA].sort()).toEqual(['BATERIA', 'CADENA', 'FRENOS', 'LUCES', 'OTRO', 'PINCHAZO']);
  });

  it.each([
    ['FRENOS', 'GRAVE'],
    ['PINCHAZO', 'GRAVE'],
    ['BATERIA', 'LEVE'],
    ['LUCES', 'LEVE'],
    ['CADENA', 'LEVE'],
    ['OTRO', 'LEVE'],
  ] as const)('%s -> %s', (tipo, gravedad) => {
    expect(gravedadDeTipo(tipo)).toBe(gravedad);
  });
});

describe('[US-41] reportarIncidencia', () => {
  it('crea la incidencia IN-002 ABIERTA con creadaEn ISO UTC y resueltaEn null', () => {
    const db = nuevaDb();
    const inc = reportarIncidencia(db, AHORA, 'B-004', 'u1', { tipo: 'LUCES', descripcion: 'Luz trasera no enciende' });
    expect(inc).toEqual({
      id: 'IN-002',
      vehiculoId: 'B-004',
      usuarioId: 'u1',
      tipo: 'LUCES',
      gravedad: 'LEVE',
      descripcion: 'Luz trasera no enciende',
      estado: 'ABIERTA',
      creadaEn: '2026-12-01T08:10:00.000Z',
      resueltaEn: null,
    });
    const fila = db.prepare("SELECT estado, creada_en, resuelta_en FROM incidencias WHERE id = 'IN-002'").get();
    expect(fila).toEqual({ estado: 'ABIERTA', creada_en: '2026-12-01T08:10:00.000Z', resuelta_en: null });
  });

  it('vehículo inexistente lanza NO_ENCONTRADO', () => {
    const db = nuevaDb();
    let err: unknown;
    try {
      reportarIncidencia(db, AHORA, 'B-999', 'u1', { tipo: 'LUCES', descripcion: 'Luz trasera no enciende' });
    } catch (e) {
      err = e;
    }
    expect(err).toBeInstanceOf(DomainError);
    expect((err as DomainError).code).toBe('NO_ENCONTRADO');
  });
});
