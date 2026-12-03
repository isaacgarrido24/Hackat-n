import { describe, expect, it } from 'vitest';
import { sinBloqueos, usuarioNoBloqueado } from './bloqueo.js';
import type { VehiculoFila } from './reservas.js';

const ahora = new Date('2026-12-01T08:10:00Z');
const vehiculo: VehiculoFila = { id: 'B-004', tipo: 'BICI', estacion_id: 'ST-01', estado: 'DISPONIBLE', bateria: null };
const validar = (bloqueado?: boolean) =>
  usuarioNoBloqueado({ vehiculo, usuarioId: 'u3', ...(bloqueado === undefined ? {} : { bloqueado }) } as never, ahora);

describe('usuario bloqueado (unidad)', () => {
  it('[US-15] CA3 sinBloqueos no bloquea a ningún usuario', () => {
    expect(sinBloqueos.estaBloqueado('u1', ahora)).toBe(false);
    expect(sinBloqueos.estaBloqueado('u3', ahora)).toBe(false);
  });
  it('[US-15] CA1 bloqueado true: USUARIO_BLOQUEADO con message no vacío', () => {
    const r = validar(true);
    expect(r?.code).toBe('USUARIO_BLOQUEADO');
    expect(typeof r?.message).toBe('string');
    expect(r?.message.length).toBeGreaterThan(0);
  });
  it('[US-15] bloqueado false: no bloquea', () => {
    expect(validar(false)).toBeNull();
  });
  it('[US-15] contexto sin el campo bloqueado: no bloquea', () => {
    expect(validar()).toBeNull();
  });
});
