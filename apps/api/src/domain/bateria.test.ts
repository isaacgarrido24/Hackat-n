import { describe, expect, it } from 'vitest';
import { BATERIA_MINIMA, bateriaSuficiente } from './bateria.js';
import type { VehiculoFila } from './reservas.js';

const ahora = new Date('2026-12-01T10:00:00Z');
const veh = (tipo: string, bateria: number | null): VehiculoFila => ({
  id: tipo === 'PATINETE' ? 'P-018' : 'B-003',
  tipo,
  estacion_id: 'ST-01',
  estado: 'DISPONIBLE',
  bateria,
});
const validar = (tipo: string, bateria: number | null) => bateriaSuficiente({ vehiculo: veh(tipo, bateria) }, ahora);

describe('batería mínima (unidad)', () => {
  it('la constante BATERIA_MINIMA es 20', () => {
    expect(BATERIA_MINIMA).toBe(20);
  });
  it('patinete al 19 % es insuficiente', () => {
    expect(validar('PATINETE', 19)?.code).toBe('BATERIA_INSUFICIENTE');
  });
  it('patinete al 20 % exacto es suficiente', () => {
    expect(validar('PATINETE', 20)).toBeNull();
  });
  it('patinete al 100 % es suficiente', () => {
    expect(validar('PATINETE', 100)).toBeNull();
  });
  it('patinete con batería nula es insuficiente', () => {
    expect(validar('PATINETE', null)?.code).toBe('BATERIA_INSUFICIENTE');
  });
  it('bici con batería nula no tiene límite', () => {
    expect(validar('BICI', null)).toBeNull();
  });
  it('el message incluye el porcentaje actual y el mínimo', () => {
    const msg = validar('PATINETE', 19)?.message ?? '';
    expect(msg).toContain('19');
    expect(msg).toContain('20');
  });
});
