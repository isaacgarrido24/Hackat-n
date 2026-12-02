import { describe, expect, it } from 'vitest';
import { DEFAULT_TEST_NOW, testClock } from '../clock.js';
import { DomainError, statusFor } from './errors.js';
import { runRules, type Validator } from './rules.js';
import { ESTADOS_VEHICULO } from './vehiculo-estados.js';

describe('reloj', () => {
  it('por defecto es 2026-12-01 09:10 Europe/Madrid', () => {
    expect(testClock()()).toEqual(DEFAULT_TEST_NOW);
    const madrid = new Intl.DateTimeFormat('sv-SE', {
      timeZone: 'Europe/Madrid', dateStyle: 'short', timeStyle: 'short',
    }).format(testClock()());
    expect(madrid).toBe('2026-12-01 09:10');
  });
  it('se puede fijar a otra hora', () => {
    expect(testClock('2026-12-02T10:00:00Z')().toISOString()).toBe('2026-12-02T10:00:00.000Z');
  });
});

describe('statusFor', () => {
  it.each(['DESCRIPCION_INVALIDA', 'FECHA_NO_PERMITIDA', 'TIPO_NO_APLICABLE', 'VALIDACION'])('%s -> 422', (c) => {
    expect(statusFor(c)).toBe(422);
  });
  it('NO_ENCONTRADO -> 404', () => expect(statusFor('NO_ENCONTRADO')).toBe(404));
  it.each(['ROL_NO_AUTORIZADO', 'BONO_YA_ACTIVO', 'LO_QUE_SEA'])('%s -> 409', (c) => {
    expect(statusFor(c)).toBe(409);
  });
});

describe('runRules', () => {
  const ok: Validator<null> = () => null;
  const a: Validator<null> = () => new DomainError('A', 'a');
  const b: Validator<null> = () => new DomainError('B', 'b');
  it('devuelve el error del primer validador que falla', () => {
    expect(runRules([ok, a, b], null, DEFAULT_TEST_NOW)?.code).toBe('A');
    expect(runRules([b, a], null, DEFAULT_TEST_NOW)?.code).toBe('B');
  });
  it('devuelve null si todo pasa', () => expect(runRules([ok], null, DEFAULT_TEST_NOW)).toBeNull());
  it('pasa el reloj a los validadores', () => {
    let visto: Date | undefined;
    runRules([(_c, now) => ((visto = now), null)], null, DEFAULT_TEST_NOW);
    expect(visto).toBe(DEFAULT_TEST_NOW);
  });
});

describe('estados del vehículo', () => {
  it('son los cuatro de E1', () => {
    expect([...ESTADOS_VEHICULO]).toEqual(['DISPONIBLE', 'RESERVADO', 'EN_USO', 'AVERIADO']);
  });
});
