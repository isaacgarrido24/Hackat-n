import { describe, expect, it } from 'vitest';
import { runRules } from './rules.js';
import { validadoresReservar, type VehiculoFila } from './reservas.js';

const v = (estado: string): VehiculoFila => ({ id: 'P-002', tipo: 'PATINETE', estacion_id: 'E-1', estado, bateria: 90 });

describe('[US-11] validadores de reservar', () => {
  it.each(['RESERVADO', 'EN_USO', 'AVERIADO'])('%s -> VEHICULO_NO_DISPONIBLE', (estado) => {
    expect(runRules(validadoresReservar, { vehiculo: v(estado), usuarioId: 'u1' }, new Date())?.code).toBe('VEHICULO_NO_DISPONIBLE');
  });
  it('DISPONIBLE pasa', () => {
    expect(runRules(validadoresReservar, { vehiculo: v('DISPONIBLE'), usuarioId: 'u1' }, new Date())).toBeNull();
  });
});
