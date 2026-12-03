import { describe, expect, it } from 'vitest';
import { sinPrestamoActivo } from './actividad.js';
import type { VehiculoFila } from './reservas.js';

const ahora = new Date('2026-12-01T08:10:00Z');
const vehiculo: VehiculoFila = { id: 'B-002', tipo: 'BICI', estacion_id: 'ST-01', estado: 'DISPONIBLE', bateria: null };
const validar = (actividad?: { prestamoEnCurso: boolean; reservaActivaVehiculoId: string | null }) =>
  sinPrestamoActivo({ vehiculo, usuarioId: 'u1', ...(actividad ? { actividad } : {}) } as never, ahora);

describe('un préstamo activo (unidad)', () => {
  it('préstamo en curso: PRESTAMO_ACTIVO', () => {
    expect(validar({ prestamoEnCurso: true, reservaActivaVehiculoId: null })?.code).toBe('PRESTAMO_ACTIVO');
  });
  it('reserva activa de otro vehículo: PRESTAMO_ACTIVO', () => {
    expect(validar({ prestamoEnCurso: false, reservaActivaVehiculoId: 'P-002' })?.code).toBe('PRESTAMO_ACTIVO');
  });
  it('reserva activa del mismo vehículo: no bloquea', () => {
    expect(validar({ prestamoEnCurso: false, reservaActivaVehiculoId: 'B-002' })).toBeNull();
  });
  it('sin actividad: no bloquea', () => {
    expect(validar({ prestamoEnCurso: false, reservaActivaVehiculoId: null })).toBeNull();
  });
  it('contexto sin el campo actividad: se interpreta como sin actividad', () => {
    expect(validar()).toBeNull();
  });
});
